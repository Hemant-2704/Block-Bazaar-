CREATE TABLE IF NOT EXISTS nfts (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(20, 8) NOT NULL DEFAULT 0,
  image VARCHAR(500),
  category VARCHAR(100),
  creator VARCHAR(255) NOT NULL,
  creator_name VARCHAR(100),
  owner VARCHAR(255) NOT NULL,
  token_id VARCHAR(255) UNIQUE NOT NULL,
  is_listed BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_nfts_creator ON nfts(creator);
CREATE INDEX IF NOT EXISTS idx_nfts_owner ON nfts(owner);
CREATE INDEX IF NOT EXISTS idx_nfts_category ON nfts(category);
CREATE INDEX IF NOT EXISTS idx_nfts_token_id ON nfts(token_id);
CREATE INDEX IF NOT EXISTS idx_nfts_created_at ON nfts(created_at DESC);

CREATE TABLE IF NOT EXISTS ipfs_metadata (
  id BIGSERIAL PRIMARY KEY,
  nft_id BIGINT NOT NULL,
  image_cid VARCHAR(255),
  metadata_cid VARCHAR(255),
  token_uri VARCHAR(500),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  FOREIGN KEY (nft_id) REFERENCES nfts(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_ipfs_metadata_nft_id ON ipfs_metadata(nft_id);

CREATE TABLE IF NOT EXISTS purchases (
  id BIGSERIAL PRIMARY KEY,
  nft_id BIGINT NOT NULL,
  buyer VARCHAR(255) NOT NULL,
  seller VARCHAR(255) NOT NULL,
  price DECIMAL(20, 8) NOT NULL,
  purchased_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  transaction_hash VARCHAR(255),
  FOREIGN KEY (nft_id) REFERENCES nfts(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_purchases_nft_id ON purchases(nft_id);
CREATE INDEX IF NOT EXISTS idx_purchases_buyer ON purchases(buyer);
CREATE INDEX IF NOT EXISTS idx_purchases_seller ON purchases(seller);
CREATE INDEX IF NOT EXISTS idx_purchases_purchased_at ON purchases(purchased_at DESC);

CREATE TABLE IF NOT EXISTS activities (
  id BIGSERIAL PRIMARY KEY,
  type VARCHAR(50) NOT NULL,
  nft_id BIGINT,
  from_user VARCHAR(255),
  to_user VARCHAR(255),
  price DECIMAL(20, 8),
  details TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  FOREIGN KEY (nft_id) REFERENCES nfts(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_activities_type ON activities(type);
CREATE INDEX IF NOT EXISTS idx_activities_nft_id ON activities(nft_id);
CREATE INDEX IF NOT EXISTS idx_activities_from_user ON activities(from_user);
CREATE INDEX IF NOT EXISTS idx_activities_to_user ON activities(to_user);
CREATE INDEX IF NOT EXISTS idx_activities_created_at ON activities(created_at DESC);

ALTER TABLE nfts ENABLE ROW LEVEL SECURITY;
ALTER TABLE ipfs_metadata ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read access for all users" ON nfts FOR SELECT USING (true);
CREATE POLICY "Enable insert for authenticated users only" ON nfts FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for all users" ON nfts FOR UPDATE USING (true);

CREATE POLICY "Enable read access for all users" ON ipfs_metadata FOR SELECT USING (true);
CREATE POLICY "Enable insert for authenticated users only" ON ipfs_metadata FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable read access for all users" ON purchases FOR SELECT USING (true);
CREATE POLICY "Enable insert for authenticated users only" ON purchases FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable read access for all users" ON activities FOR SELECT USING (true);
CREATE POLICY "Enable insert for authenticated users only" ON activities FOR INSERT WITH CHECK (true);

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_nfts_updated_at BEFORE UPDATE ON nfts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
