import supabase from './_supabase.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { buyer } = req.query;
      let query = supabase.from('purchases').select('*, nfts(*)').order('purchased_at', { ascending: false });
      if (buyer) query = query.eq('buyer', buyer);
      const { data, error } = await query;
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'POST') {
      const { nft_id, buyer, seller, price } = req.body;
      
      const { data: purchase, error: purchaseError } = await supabase
        .from('purchases')
        .insert({ nft_id, buyer, seller, price: parseFloat(price) })
        .select()
        .single();
      if (purchaseError) throw purchaseError;

      const { error: updateError } = await supabase
        .from('nfts')
        .update({ owner: buyer, is_listed: false })
        .eq('id', nft_id);
      if (updateError) throw updateError;

      return res.status(201).json(purchase);
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message });
  }
}
