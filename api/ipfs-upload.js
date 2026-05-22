import supabase from './_supabase.js';

const PINATA_JWT = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySW5mb3JtYXRpb24iOnsiaWQiOiI2NDk2NWVjMS0wYmNmLTQ4YWQtOWYxMC0yY2ZiNTkwYmNlNTgiLCJlbWFpbCI6ImhlbWFudHJhdGhvcmUyNzA0QGdtYWlsLmNvbSIsImVtYWlsX3ZlcmlmaWVkIjp0cnVlLCJwaW5fcG9saWN5Ijp7InJlZ2lvbnMiOlt7ImRlc2lyZWRSZXBsaWNhdGlvbkNvdW50IjoxLCJpZCI6IkZSQTEifSx7ImRlc2lyZWRSZXBsaWNhdGlvbkNvdW50IjoxLCJpZCI6Ik5ZQzEifV0sInZlcnNpb24iOjF9LCJtZmFfZW5hYmxlZCI6ZmFsc2UsInN0YXR1cyI6IkFDVElWRSJ9LCJhdXRoZW50aWNhdGlvblR5cGUiOiJzY29wZWRLZXkiLCJzY29wZWRLZXlLZXkiOiI0Y2E5NGQ4NGIwMGZhNGI3Yzk1MSIsInNjb3BlZEtleVNlY3JldCI6IjA0ZDg5YTIwN2JlMDlmOTc5NDEyYWUzMjE4OThjYmYyNTI3M2VjN2Y1NzliYWQ2MDg0ZGRlOTM5N2JiZmM0ZTAiLCJleHAiOjE4MDk2MzA3MTh9.ktvgUudw6np1GbTeFIHpwcu9Jjp71eZy-zktxZxfsNY';
const PINATA_GATEWAY = 'https://gateway.pinata.cloud/ipfs/';

const POLYGON_CHAIN_ID = 137;

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'POST') {
      const { file, metadata, action } = req.body;

      if (action === 'upload-image' && file) {
        const imageCid = await pinFileToIPFS(file);
        return res.status(200).json({ 
          success: true, 
          cid: imageCid,
          url: `${PINATA_GATEWAY}${imageCid}`,
          ipfsUri: `ipfs://${imageCid}`
        });
      }

      if (action === 'upload-metadata' && metadata) {
        const metaCid = await pinJSONToIPFS(metadata);
        return res.status(200).json({ 
          success: true, 
          cid: metaCid,
          url: `${PINATA_GATEWAY}${metaCid}`,
          ipfsUri: `ipfs://${metaCid}`,
          tokenURI: `ipfs://${metaCid}`
        });
      }

      if (action === 'mint-nft') {
        const { name, description, price, category, creator, creator_name, imageData } = req.body;

        const imageCid = await pinFileToIPFS(imageData);

        const nftMetadata = {
          name,
          description,
          image: `ipfs://${imageCid}`,
          attributes: [
            { trait_type: "Category", value: category },
            { trait_type: "Creator", value: creator_name },
            { trait_type: "Blockchain", value: "Polygon" },
            { trait_type: "Standard", value: "ERC-721" },
            { trait_type: "Storage", value: "IPFS" },
            { display_type: "date", trait_type: "Created", value: new Date().toISOString() }
          ]
        };
        const metaCid = await pinJSONToIPFS(nftMetadata);
        const tokenURI = `ipfs://${metaCid}`;

        const tokenId = `NFT-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
        
        const { data: nft, error } = await supabase
          .from('nfts')
          .insert({
            name,
            description,
            price: parseFloat(price),
            image: `${PINATA_GATEWAY}${imageCid}`,
            category,
            creator,
            creator_name,
            owner: creator,
            token_id: tokenId,
            is_listed: true
          })
          .select()
          .single();

        if (error) throw new Error(`Database error: ${error.message}`);

        try {
          await supabase.from('ipfs_metadata').insert({
            nft_id: nft.id,
            image_cid: imageCid,
            metadata_cid: metaCid,
            token_uri: tokenURI,
            image_url: `${PINATA_GATEWAY}${imageCid}`
          });
        } catch (ipfsErr) {
          console.error('IPFS metadata save warning:', ipfsErr.message);
        }

        try {
          await fetch(`${process.env.VERCEL_URL || ''}/api/activities`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              type: 'mint',
              from_user: creator,
              price: parseFloat(price),
              details: `Minted ${name} on Polygon - IPFS (${metaCid.slice(0, 12)}...)`
            }),
          });
        } catch (activityErr) {
          console.error('Activity log warning:', activityErr.message);
        }

        return res.status(201).json({
          success: true,
          nft: {
            ...nft,
            ipfs_image_cid: imageCid,
            ipfs_metadata_cid: metaCid,
            token_uri: tokenURI
          },
          network: {
            chain: 'Polygon',
            chainId: POLYGON_CHAIN_ID,
            currency: 'MATIC'
          },
          ipfs: {
            imageCid,
            imageUrl: `ipfs://${imageCid}`,
            metadataCid: metaCid,
            tokenURI
          }
        });
      }

      return res.status(400).json({ error: 'Invalid action. Use: upload-image, upload-metadata, or mint-nft' });
    }

    if (req.method === 'GET') {
      const { cid } = req.query;
      if (!cid) {
        return res.status(200).json({ 
          message: 'Pinata IPFS Integration Active',
          gateway: PINATA_GATEWAY,
          network: 'Polygon',
          chainId: POLYGON_CHAIN_ID,
          status: 'connected'
        });
      }

      const response = await fetch(`https://api.pinata.cloud/pinning/pinList?hashContains=${cid}&status=pinned`, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${PINATA_JWT}` }
      });
      const data = await response.json();
      return res.status(200).json(data);
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('IPFS Upload Error:', err);
    res.status(500).json({ error: err.message || 'IPFS upload failed' });
  }
}

async function pinFileToIPFS(base64Data) {
  const base64Content = base64Data.replace(/^data:\w+\/[\w-]+;base64,/, '');
  const buffer = Buffer.from(base64Content, 'base64');
  
  const formData = new FormData();
  const blob = new Blob([buffer]);
  formData.append('file', blob, `nft-${Date.now()}.png`);
  
  formData.append('pinataMetadata', JSON.stringify({
    name: `BlockBazaar-NFT-Polygon-${Date.now()}`,
    keyvalues: { platform: 'blockbazaar', type: 'nft-image', network: 'polygon', timestamp: Date.now().toString() }
  }));
  
  formData.append('pinataOptions', JSON.stringify({ cidVersion: 1, wrapWithDirectory: false }));

  const response = await fetch('https://api.pinata.cloud/pinning/pinFileToIPFS', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${PINATA_JWT}` },
    body: formData
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Pinata upload failed: ${response.status} - ${errorText}`);
  }
  
  const result = await response.json();
  return result.IpfsHash;
}

async function pinJSONToIPFS(jsonData) {
  const response = await fetch('https://api.pinata.cloud/pinning/pinJSONToIPFS', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${PINATA_JWT}` },
    body: JSON.stringify({
      pinataMetadata: { 
        name: `BlockBazaar-Metadata-${jsonData.name || Date.now()}`, 
        keyvalues: { platform: 'blockbazaar', type: 'nft-metadata', network: 'polygon', timestamp: Date.now().toString() } 
      },
      pinataOptions: { cidVersion: 1 },
      pinataContent: jsonData
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Pinata JSON failed: ${response.status} - ${errorText}`);
  }
  
  const result = await response.json();
  return result.IpfsHash;
}
