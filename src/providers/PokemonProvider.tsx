import {createContext, useState, useEffect} from 'react';
import type { IPokemon, IPokemonWithDetails } from '../types/pokemonTypes';


interface IPokemonProviderProps {
    children: React.ReactNode;
}

export interface IPokemonContextType {
    pokemon: IPokemonWithDetails[];
    types: Set<string>;
    loading: boolean;
    error: string;
}

const PokemonContext = createContext<IPokemonContextType | null>(null);

export default function PokemonProvider({ children }: IPokemonProviderProps) {
    const [pokemon, setPokemon] = useState<IPokemonWithDetails[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        async function fetchDetails(url: string) {
            try {
                const response = await fetch(url);
                // TODO FOR PRODUCTION: Add result.ok check/error handling and check response data shape
                const result = await response.json();

                const foundTypes = result?.types?.map((type: {type: {name: string}}) => type.type.name);
                
                const details: Omit<IPokemonWithDetails, 'name' | 'url'> = {
                    image: result.sprites.front_default,
                    id: result.id,
                    sound: result.cries.latest,
                    types: foundTypes
                }
                return details;
            } catch (err) {
                // TODO FOR PRODUCTION: Add better error handling for individual detail fails
                console.error(err);
                return;
            }
        }

        async function fetchData() {
            const url = `https://pokeapi.co/api/v2/pokemon?limit=500`;

            setLoading(true);
            setError('');

            try {
                const response = await fetch(url);
                const result = await response.json();
                // TODO FOR PRODUCTION: Add result.ok check/error handling and check result data shape

                const resultsWithDetails: IPokemonWithDetails[] = result.results.map(async (item: IPokemon): Promise<IPokemonWithDetails> => {
                    // TODO FOR PRODUCTION: Add better separate async handling for fetchDetails, so the whole
                    // list doesn't derail if one item fetch fails
                    const details = await fetchDetails(item.url);

                    return {
                        ...item,
                        ...details
                    };
                })
                
                const resolvedItems = await Promise.all(resultsWithDetails);
                setPokemon(resolvedItems);
            } catch (err) {
                // TODO FOR PRODUCTION: Add better error handling
                console.error(err);
                setError('There was a problem fetching Pokemon');
                setPokemon([]);
            } finally {
                setLoading(false)
            }
        }

        fetchData();
    }, []);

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
        <PokemonContext.Provider value={{ pokemon, types, loading, error }}>
            { children }
        </PokemonContext.Provider>
    )
}

export { PokemonContext };