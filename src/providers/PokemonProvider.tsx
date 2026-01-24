import {createContext, useState, useEffect} from 'react';
import type { IPokemon, IPokemonWithDetails } from '../types/pokemonTypes';


interface IPokemonProviderProps {
    children: React.ReactNode;
}

export interface IPokemonContextType {
    pokemon: IPokemonWithDetails[];
}

const PokemonContext = createContext<IPokemonContextType | null>(null);

export default function PokemonProvider({ children }: IPokemonProviderProps) {
    const [pokemon, setPokemon] = useState<IPokemonWithDetails[]>([]);

    useEffect(() => {
        
        async function fetchDetails(url: string) {
            try {
                const response = await fetch(url);
                const result = await response.json();
                console.log(result)
                const details: Omit<IPokemonWithDetails, 'name' | 'url'> = {
                    image: result.sprites.front_default,
                    id: result.id,
                    sound: result.cries.latest
                }
                return details;
            } catch (err) {
                console.error(err);
                return;
            }
        }
        async function fetchData() {
            const url = `https://pokeapi.co/api/v2/pokemon?limit=500`;
            try {
                const response = await fetch(url);
                const result = await response.json();
                const resultsWithImage: IPokemonWithDetails[] = result.results.map(async (item: IPokemon): Promise<IPokemonWithDetails> => {
                    const details = await fetchDetails(item.url)
                    return {
                        ...item,
                        ...details
                    };
                })
                
                const resolvedItems = await Promise.all(resultsWithImage);
                setPokemon(resolvedItems);
            } catch (err) {
                console.error(err);
            }
        }

        fetchData();
    }, []);

    return (
        <PokemonContext.Provider value={{ pokemon }}>
            { children }
        </PokemonContext.Provider>
    )
}

export { PokemonContext };