import { useState, useContext, useMemo, useEffect } from "react";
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
        //TODO FOR PRODUCTION: Add better error handling, break context out into a hook 
        console.error('Pokemon data context not available.')
        throw new Error('Pokemon data context not available.');
    }

    const { pokemon, types, loading, error } = pokemonContext;

    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
    const [sortOrder, setSortOrder] = useState('');
    const [typeFilter, setTypeFilter] = useState('');

    useEffect(() => {
        const timeout = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm);
        }, 300);
      
        return () => clearTimeout(timeout);
      }, [searchTerm]);


    const displayedPokemon = useMemo(() => {
        // TODO FOR PRODUCTION: I'd try to optimize this a bit if possible
        const filteredPokemon = (!typeFilter && !debouncedSearchTerm) ? pokemon : pokemon?.filter(p => {
            if (typeFilter && debouncedSearchTerm) {
                return p.name.includes(debouncedSearchTerm.toLowerCase()) && p.types?.includes(typeFilter);
            } else if (typeFilter) {
                return p.types?.includes(typeFilter);;
            } else {
                return p.name.includes(debouncedSearchTerm.toLowerCase());
            }
        });

        if (!sortOrder) {
            return filteredPokemon;
        } 
        
        return [...filteredPokemon].sort((a: IPokemonWithDetails, b: IPokemonWithDetails) => {
            return sortOrder === "asc" ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name);
        });
    }, [pokemon, debouncedSearchTerm, sortOrder, typeFilter])

    return (
        <div className={`${styles.home} page-content`}>
            {error && 
                <div className={styles['user-message']}>
                    <h1 className="error">{error}</h1>
                </div>
            }

            {loading && 
                <div className={styles['user-message']}>
                    <h1 className={styles['large-font']}>Loading...</h1>
                </div>
            }
            
            {(!loading && !error && displayedPokemon) && <>
                <div className={styles['list-controls']}>
                    <div>
                        <label>
                            Search:
                            <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                        </label>

                        {types?.size > 0 && 
                            <label>
                                <span>Filter by type:</span>
                                <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                                    <option value="">All Types</option>
                                    {[...types].map((type, i) => {
                                        return (
                                            <option key={`${type}-${i}`} value={type}>{type.toUpperCase()}</option>
                                        )
                                    })}
                                </select>
                            </label>
                        }
                    </div>
                    

                    <label>
                        <span>Sort:</span>
                        <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
                            <option value="">Default</option>
                            <option value="asc">A-Z</option>
                            <option value="desc">Z-A</option>
                        </select>
                    </label>
                </div>

                {(displayedPokemon?.length > 0) && 
                    <div className={styles.container}>
                        {displayedPokemon?.map((pokemon) => (
                            <PokemonCard {...pokemon} key={pokemon.id} />
                        ))}
                    </div>
                }

                {(displayedPokemon?.length === 0) && 
                    <div className={styles['user-message']}>
                        <h1 className={styles['large-font']}>No items found.</h1>
                    </div>
                }
            </>
            }
        </div>
    );
}

export default Home;
