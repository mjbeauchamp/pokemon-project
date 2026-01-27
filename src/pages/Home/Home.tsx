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

    const { pokemon, loading, error } = pokemonContext;

    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
    const [sortOrder, setSortOrder] = useState('');
    const [typeFilter, setTypeFilter] = useState('');

    useEffect(() => {
        const timeout = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm);
        }, 250);
      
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
    }, [pokemon, debouncedSearchTerm, sortOrder, typeFilter]);

    const types = pokemon.reduce((acc: Set<string>, val: IPokemonWithDetails) => {
        if (val.types?.length) {
            val.types.forEach(type => {
                if (!acc.has(type)) {
                    acc.add(type);
                }
            });
            
            return acc;
        } 
        
        return acc;
    }, new Set());

    return (
        <div className={`${styles.home} page-content`}>
            <h1 className="luckiest-guy">Pokédex</h1>
            {error && 
                <div className={styles['user-message']}>
                    <h1 className="error">{error}</h1>
                </div>
            }

            {loading && 
                <div className={styles['user-message']}>
                    <h2 className="text-lg">Loading...</h2>
                </div>
            }
            
            {(!loading && !error && displayedPokemon) && <>
                <div className={styles['list-controls']}>
                    <div className={styles['filter-controls']}>
                        <div className={styles['list-control-container']}>
                            <label htmlFor="searchTerm">Search by name:</label>
                            <input
                                id="searchTerm"
                                type="text" 
                                value={searchTerm} 
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className={styles['list-control']}
                            />
                        </div>
                            

                        {types?.size > 0 && 
                            <div className={styles['list-control-container']}>
                                {/* TODO IN PRODUCTION: Use component library for more configurable select styles and behavior */}
                                <label htmlFor="typeSearch">Type filter:</label>
                                <select
                                    id="typeSearch"
                                    value={typeFilter}
                                    onChange={(e) => setTypeFilter(e.target.value)}
                                    className={styles['list-control']}
                                >
                                    <option value="">All Types</option>
                                    {[...types].map((type, i) => {
                                        return (
                                            <option key={`${type}-${i}`} value={type}>{type.toUpperCase()}</option>
                                        )
                                    })}
                                </select>
                            </div>
                        }
                    </div>
                    

                    <div className={styles['list-control-container']}>
                        {/* TODO IN PRODUCTION: Use component library for more configurable select styles and behavior */}
                        <label htmlFor="sort">Sort:</label>
                        <select
                            id="sort"
                            value={sortOrder} 
                            onChange={(e) => setSortOrder(e.target.value)} 
                            className={styles['list-control']}
                        >
                            <option value="">Default</option>
                            <option value="asc">A-Z</option>
                            <option value="desc">Z-A</option>
                        </select>
                    </div>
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
                        <h2 className="text-lg">No Pokémon found.</h2>
                    </div>
                }
            </>
            }
        </div>
    );
}

export default Home;
