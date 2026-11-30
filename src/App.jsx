import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { WalletProvider } from './context/WalletContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Explore from './pages/Explore';
import NFTDetail from './pages/NFTDetail';
import Create from './pages/Create';
import Profile from './pages/Profile';
import Artists from './pages/Artists';
import ArtistDetail from './pages/ArtistDetail';
import About from './pages/About';
import IPFSInfo from './pages/IPFSInfo';
import Contracts from './pages/Contracts';

function App() {
  return (
    <WalletProvider>
      <Router>
        <div className="min-h-screen bg-[#0a0a0a] text-white">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/nft/:id" element={<NFTDetail />} />
            <Route path="/create" element={<Create />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/artists" element={<Artists />} />
            <Route path="/artist/:creator" element={<ArtistDetail />} />
            <Route path="/about" element={<About />} />
            <Route path="/ipfs" element={<IPFSInfo />} />
            <Route path="/contracts" element={<Contracts />} />
          </Routes>
        </div>
      </Router>
    </WalletProvider>
  );
}

export default App;
