import { useState, useContext, useMemo } from "react";
import styles from './Home.module.css'
import { PokemonContext } from "../../providers/PokemonProvider";
import type { IPokemonContextType } from "../../providers/PokemonProvider";
import type { IPokemonWithDetails } from "../../types/pokemonTypes";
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
    const [sortOrder, setSortOrder] = useState('');

    
    
    const filteredPokemon = pokemon?.filter(pokemon => {
        if (searchTerm) {
            return pokemon.name.includes(searchTerm.toLowerCase()) 
        }
        
        return pokemon;
    });

    const sortedPokemon = useMemo(() => {
        if (!sortOrder) return filteredPokemon;

        return [...filteredPokemon].sort((a: IPokemonWithDetails, b: IPokemonWithDetails) => {
            
            return sortOrder === "asc" ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name);
        });
    }, [filteredPokemon, sortOrder])

    return (
        <div className={`${styles.home} page-content`}>
            <div className={styles['list-controls']}>
                <label>
                    Search:
                    <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                </label>

                <label>
                    <span>Sort:</span>
                    <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
                        <option value="">Default</option>
                        <option value="asc">A-Z</option>
                        <option value="desc">Z-A</option>
                    </select>
                </label>
            </div>
            
            <div className={styles.container}>
                {sortedPokemon?.map((pokemon) => (
                    <PokemonCard {...pokemon} key={pokemon.id} />
                ))}
            </div>
        </div>
        
    );
}



export default Home;
