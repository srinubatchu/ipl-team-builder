import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import TeamBuilder from "./pages/TeamBuilder";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/team/:short" element={<TeamBuilder />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;