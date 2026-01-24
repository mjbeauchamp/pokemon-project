import { useState, useContext } from "react";
import styles from './Home.module.css'
import { PokemonContext } from "../../providers/PokemonProvider";
import type { IPokemonContextType } from "../../providers/PokemonProvider";
import PokemonCard from "../../components/PokemonCard/PokemonCard";

/*
Pokemon Search

1. Create a basic card component for each Pokemon
2. Organize the cards into a grid
3. Add a search input that filters Pokémon by name in real-time
*/

function Home() {
    const pokemonContext: IPokemonContextType | null = useContext(PokemonContext);

    if (!pokemonContext || pokemonContext === null) {
        //TODO FOR PRODUCTION: Add better error handling
        console.error('Pokemon data context not available.')
        throw new Error('Pokemon data context not available.');
    }

    const { pokemon } = pokemonContext;
    const [searchTerm, setSearchTerm] = useState('');

    
    
    const filteredPokemon = pokemon?.filter(pokemon => {
        if (searchTerm) {
            return pokemon.name.includes(searchTerm.toLowerCase()) 
        }
        
        return pokemon;
    });

    return (
        <div className={`${styles.home} page-content`}>
            <label>
                Search:
                <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </label>
            <div className={styles.container}>
                {filteredPokemon?.map((pokemon) => (
                    <PokemonCard {...pokemon} key={pokemon.id} />
                ))}
            </div>
        </div>
        
    );
}



export default Home;
