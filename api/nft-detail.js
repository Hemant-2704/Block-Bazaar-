import supabase from './_supabase.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const { id } = req.query;

    if (!id) {
      return res.status(400).json({ error: 'NFT id is required' });
    }

    if (req.method === 'GET') {
      const { data, error } = await supabase
        .from('nfts')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (error) throw error;
      if (!data) {
        return res.status(404).json({ error: 'NFT not found' });
      }

      const { data: ipfsData } = await supabase
        .from('ipfs_metadata')
        .select('*')
        .eq('nft_id', id)
        .maybeSingle();

      if (ipfsData) {
        data.ipfs_image_cid = ipfsData.image_cid;
        data.ipfs_metadata_cid = ipfsData.metadata_cid;
        data.token_uri = ipfsData.token_uri;
      }

      return res.status(200).json(data);
    }

    if (req.method === 'PUT') {
      const { price, is_listed, owner, buyer } = req.body;
      const updates = {};
      if (price !== undefined) updates.price = parseFloat(price);
      if (is_listed !== undefined) updates.is_listed = is_listed;
      if (owner !== undefined) updates.owner = owner;
      if (buyer !== undefined) updates.owner = buyer;

      const { data, error } = await supabase
        .from('nfts')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message });
  }
}
