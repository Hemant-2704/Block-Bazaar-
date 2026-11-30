import supabase from './_supabase.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { category, creator, owner, search } = req.query;
      let query = supabase.from('nfts').select('*');
      
      if (category) query = query.eq('category', category);
      if (creator) query = query.ilike('creator', creator);
      if (owner) query = query.ilike('owner', owner);
      if (search) query = query.ilike('name', `%${search}%`);
      
      const { data, error } = await query.order('created_at', { ascending: false });
      if (error) throw error;

      if (data && data.length > 0) {
        const nftIds = data.map(n => n.id);
        const { data: ipfsRecords } = await supabase
          .from('ipfs_metadata')
          .select('*')
          .in('nft_id', nftIds);

        if (ipfsRecords) {
          const ipfsMap = {};
          ipfsRecords.forEach(record => {
            ipfsMap[record.nft_id] = record;
          });
          data.forEach(nft => {
            const ipfs = ipfsMap[nft.id];
            if (ipfs) {
              nft.ipfs_image_cid = ipfs.image_cid;
              nft.ipfs_metadata_cid = ipfs.metadata_cid;
              nft.token_uri = ipfs.token_uri;
            }
          });
        }
      }

      return res.status(200).json(data);
    }

    if (req.method === 'POST') {
      const { name, description, price, image, category, creator, creator_name } = req.body;
      const tokenId = `NFT-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      
      const { data, error } = await supabase
        .from('nfts')
        .insert({
          name,
          description,
          price: parseFloat(price),
          image,
          category,
          creator,
          creator_name,
          owner: creator,
          token_id: tokenId,
          is_listed: true
        })
        .select()
        .single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message });
  }
}
