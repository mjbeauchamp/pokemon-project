import { useEffect, useContext, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { PokemonContext } from "../../providers/PokemonProvider";
import type { IPokemonContextType } from "../../providers/PokemonProvider";
import type { IPokemonWithDetails, IEvolutionChainNode } from "../../types/pokemonTypes";
import PokemonCard from "../../components/PokemonCard/PokemonCard";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import styles from "./PokemonDetails.module.css";


export default function PokemonDetails() {
    const [pokemonDetails, setPokemonDetails] = useState<IPokemonWithDetails | null>(null);
    const [evolutionChain, setEvolutionChain] = useState<string[]>([]);
    const {id} = useParams();
    const navigate = useNavigate();

    const pokemonContext: IPokemonContextType | null = useContext(PokemonContext);

    if (!pokemonContext || pokemonContext === null) {
        //TODO FOR PRODUCTION: Add better error handling, break context out into a hook 
        console.error('Pokemon data context not available.')
        throw new Error('Pokemon data context not available.');
    }

    const { pokemon } = pokemonContext;

    const pokemonCry = pokemonDetails?.sound && new Audio(pokemonDetails.sound);

    useEffect(() => {
        const parseEvolutionChain = (data: IEvolutionChainNode[] , evolutionList: string[] = []) => {
            // TODO IN PRODUCTION: I'd parse and organize this better, so that you could illustrate
            // different potential evolution paths more clearly
            if (Array.isArray(data) && data.length > 0) {
                data.forEach((nextPokemon: IEvolutionChainNode) => {
                    const nextPokemonData = nextPokemon?.species?.name;

                    if (nextPokemonData) {
                        evolutionList.push(nextPokemonData)
                        if (Array.isArray(nextPokemon.evolves_to) && nextPokemon.evolves_to.length > 0) {
                            parseEvolutionChain(nextPokemon.evolves_to, evolutionList)
                        }
                    }
                });
            }

            return evolutionList;
        }

        const fetchEvolutionChain = async (url: string) => {
            try {
                const response = await fetch(url);
                // TODO IN PRODUCTION: Add response.ok check and better error handling
                const result = await response.json();
                const evolutionList = parseEvolutionChain([result.chain])

                setEvolutionChain(evolutionList);
            } catch (err) {
                console.error(err);
                return;
            }
        }

        const fetchSpeciesData = async (id: string) => {
            try {
                const response = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${id}`);
                // TODO IN PRODUCTION: Add response.ok check and better error handling
                const result = await response.json();
                
                if (result.evolution_chain?.url) {
                    fetchEvolutionChain(result.evolution_chain.url)
                }
            } catch (err) {
                // TODO IN PRODUCTION: Add better error handling
                console.error(err);
                return;
            }
        }

        if (id && pokemon?.length > 0) {
            const details = pokemon.find(p => p.id?.toString() === id);
            if (details) {
                setPokemonDetails(details);

                if (details.id) {
                    fetchSpeciesData(details.id.toString());
                }
            }
        }
    }, [id, pokemon])

    const navigateBack = () => {
        navigate(-1);
    }

    const evolutionList = evolutionChain.map(evolutionName => {
        if (Array.isArray(pokemon)) {
            const evolutionDetails = pokemon.find(p => p.name === evolutionName);

            if (evolutionDetails) {
                return (
                    <PokemonCard 
                        key={evolutionDetails.id} 
                        isCurrentDetail={evolutionDetails.id?.toString() === id} {...evolutionDetails}
                        header3={true}
                    />
                )
            }
        }   

        return null;
    })

    const playCry = () => {
        if (pokemonCry) {
            pokemonCry.currentTime = 0; // restart if already playing
            pokemonCry.play();
        }
    }

    return (
        <>            
            <div className={`page-content ${styles['pokemon-details-container']}`}>
                <button onClick={navigateBack} className={`btn text-style ${styles['back-btn']}`}>
                    <FontAwesomeIcon icon={faArrowLeft} size="sm"></FontAwesomeIcon>
                    <span>Back</span>
                </button>

                {pokemonDetails && <div className={styles['pokemon-details']}>
                    <div className={styles['primary-info']}>
                        <h1>{pokemonDetails?.name}</h1>
                        
                        <div className={styles['image-container']}>
                            <img src={pokemonDetails.image} alt={pokemonDetails?.name} />
                        </div>
                    </div>

                    <div>
                        {pokemonDetails?.sound && <button onClick={playCry}>Play Cry</button>}
                    </div>
                </div>}

                {/* TODO IN PRODUCTION: I'd add more detail to the data and here, so you could see different possible evolution paths */}
                {evolutionChain.length > 0 && 
                    <div className={styles['evolution-container']}>
                        <h2>Potential Evolution</h2>
                        <div className={styles['evolution-grid']}>
                            {evolutionList}
                        </div>
                    </div>
                }
            </div>
        </>
    )
}