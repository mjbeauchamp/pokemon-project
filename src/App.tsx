import { useEffect, useState } from "react";
import './app.css'

/*
Pokemon Search

1. Create a basic card component for each Pokemon
2. Organize the cards into a grid
3. Add a search input that filters Pokémon by name in real-time
*/

interface IPokemon {
    name: string;
    url: string;
}

interface IPokemonWithImage extends IPokemon {
    image: string;
}

function App() {
    const [pokemon, setPokemon] = useState<IPokemonWithImage[]>([]);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        
        async function fetchImage(url: string) {
            try {
                const response = await fetch(url);
                const result = await response.json();
                return result.sprites.front_default;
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
                const resultsWithImage: IPokemonWithImage[] = result.results.map(async (item: IPokemon) => {
                    const image = await fetchImage(item.url)
                    return {
                        ...item,
                        image
                    };
                })
                
                const resolvedItems = await Promise.all(resultsWithImage);
                console.log('HI:', resolvedItems)
                setPokemon(resolvedItems);
            } catch (err) {
                console.error(err);
            }
        }

        fetchData();
    }, []);
    
    const filteredPokemon = pokemon?.filter(pokemon => {
        console.log()
        if (searchTerm) {
            return pokemon.name.includes(searchTerm.toLowerCase()) 
        }
        
        return pokemon;
    });

    return (
        <>
            <label>
                Search:
                <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </label>
            <div className="container">
            {filteredPokemon?.map((pokemon) => (
                <Pokemon {...pokemon} key={pokemon.name} />
            ))}
        </div>
        </>
        
    );
}

function Pokemon(props: IPokemonWithImage) {
    // const [imgUrl, setImgUrl] = useState<string | null>(null);

    // useEffect(() => {
    //     async function fetchData() {
    //         try {
    //             const response = await fetch(props.url);
    //             const result = await response.json();
    //             setImgUrl(result.sprites.front_default);
    //         } catch (err) {
    //             console.error(err);
    //         }
    //     }

    //     fetchData();
    // }, []);

    return (
        <div className="card">
            {props.image ? <img src={props.image} /> : null}
            <p className="card-title">{props.name}</p>
        </div>
    );
}

export default App;
