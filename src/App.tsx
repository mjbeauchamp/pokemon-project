import {Routes, Route} from 'react-router';
import './app.css'
import RootLayout from "./layouts/RootLayout/RootLayout";
import Home from "./pages/Home/Home";
import PokemonDetails from './pages/PokemonDetails/PokemonDetails';

function App() {
    return (
        <>
            <Routes>
                <Route element={<RootLayout />}>
                    <Route path="/" element = {<Home />} />
                    <Route path="/:id" element = {<PokemonDetails />} />
                </Route>
            </Routes>
        </>
    );
}

export default App;
