import Home from './pages/Home';
import Elections from './pages/Elections';
import Vote from './pages/Vote';
import Results from './pages/Results';
import VerifyVote from './pages/VerifyVote';
import AdminElections from './pages/AdminElections';
import AdminCandidates from './pages/AdminCandidates';
import AdminAnalytics from './pages/AdminAnalytics';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Home": Home,
    "Elections": Elections,
    "Vote": Vote,
    "Results": Results,
    "VerifyVote": VerifyVote,
    "AdminElections": AdminElections,
    "AdminCandidates": AdminCandidates,
    "AdminAnalytics": AdminAnalytics,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};