import supabase from './_supabase.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { address } = req.query;
      if (!address) {
        return res.status(400).json({ error: 'Address is required' });
      }

      const { data: nfts, error } = await supabase
        .from('nfts')
        .select('creator, creator_name')
        .ilike('creator', address)
        .limit(1);

      if (error) throw error;

      if (nfts && nfts.length > 0) {
        return res.status(200).json({
          address,
          artist_name: nfts[0].creator_name || 'Anonymous Artist',
        });
      }

      return res.status(200).json({
        address,
        artist_name: 'Anonymous Artist',
      });
    }

    if (req.method === 'PUT') {
      const { address, artist_name } = req.body;
      
      if (!address || !artist_name) {
        return res.status(400).json({ error: 'Address and artist_name are required' });
      }

      if (artist_name.trim().length < 1 || artist_name.trim().length > 100) {
        return res.status(400).json({ error: 'Artist name must be between 1 and 100 characters' });
      }

      // Update all NFTs created by this artist
      const { error: updateError } = await supabase
        .from('nfts')
        .update({ creator_name: artist_name.trim() })
        .ilike('creator', address);

      if (updateError) throw updateError;

      return res.status(200).json({
        success: true,
        address,
        artist_name: artist_name.trim()
      });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message });
  }
}
