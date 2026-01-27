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
    const [growthRate, setGrowthRate] = useState('');
    const [evolvesFromSpecies, setEvolvesFromSpecies] = useState('');
    const [description, setDescription] = useState('');
    const {id} = useParams();
    const navigate = useNavigate();

    const pokemonContext: IPokemonContextType | null = useContext(PokemonContext);

    if (!pokemonContext || pokemonContext === null) {
        //TODO FOR PRODUCTION: Add better error handling, break context out into a hook 
        console.error('Pokemon data context not available.')
        throw new Error('Pokemon data context not available.');
    }

    // TODO FOR PRODUCTION: Get error from context too, handle pokemon data error state for this page
    const { pokemon, loading } = pokemonContext;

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

        // I'm fetching more granular species data here than what's available in the initial call we make in the provider,
        // and ideally in production it would be nice to add this data to the context pokemon data, so we could check there 
        // for it if the user navigates away from this page and then back, rather than re-running this call each time
        const fetchSpeciesData = async (id: string) => {
            try {
                const response = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${id}`);
                // TODO IN PRODUCTION: Add response.ok check and better error handling and data shape checking
                const result = await response.json();
                
                // TODO IN PRODUCTION: Since fetchEvolutionChain involves an async call, I'd spend more time
                // around async error handling for this call generally
                if (result.evolution_chain?.url) {
                    fetchEvolutionChain(result.evolution_chain.url)
                }

                if (result.growth_rate?.name) {
                    setGrowthRate(result.growth_rate.name);
                }

                if (result.evolves_from_species?.name) {
                    setEvolvesFromSpecies(result.evolves_from_species.name);
                }

                if (result.flavor_text_entries?.length > 0 ) {
                    const descriptionEntry = result.flavor_text_entries.find((entry: {language?: {name?: string}}) => {
                        return entry?.language?.name === 'en';
                    })

                    if (descriptionEntry?.flavor_text) {
                        setDescription(descriptionEntry.flavor_text)
                    }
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
                        isCurrentDetail={evolutionDetails.id?.toString() === id}
                        header3={true}
                        {...evolutionDetails}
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

                {loading && <p className="text-lg">Loading...</p>}

                {pokemonDetails && <div className={styles['pokemon-info-container']}>
                    <h1 className="luckiest-guy">{pokemonDetails?.name}</h1>

                    <div className={styles['pokemon-details']}>
                        <div className={styles['primary-info']}>
                            
                            <div className={styles['image-container']}>
                                <img src={pokemonDetails.image} alt={pokemonDetails?.name} />
                            </div>
                        </div>

                        <div className={styles['stat-info']}>
                            {description && <p className="flex-column">
                                <span className={styles['info-title']}>INFO: </span>
                                <span>{description}</span>
                            </p>}

                            {pokemonDetails.types && <p>
                                <span className={styles['info-title']}>TYPE: </span>
                                    {pokemonDetails.types.map((type, i, array) => {
                                        const text = i === array.length - 1 ? type : `${type}, `
                                        return <span key={`${i}-${type}`} className={styles['info-text']}>{text}</span>
                                    })}
                            </p>}

                            {growthRate && <p>
                                <span className={styles['info-title']}>GROWTH RATE: </span>
                                <span className={styles['info-text']}>{growthRate}</span>
                            </p>}

                            {(evolvesFromSpecies && evolvesFromSpecies !== pokemonDetails?.name) && <p>
                                <span className={styles['info-title']}>EVOLVES FROM: </span>
                                <span className={styles['info-text']}>{evolvesFromSpecies}</span>
                            </p>}

                            {pokemonDetails?.sound && <div className={styles['sound-button-container']}>
                                <hr />
                                <button onClick={playCry} className={styles['sound-button']}>PLAY CRY</button>
                            </div>}
                        </div>
                    </div>
                    
                    
                </div>}

                {/* TODO IN PRODUCTION: I'd add more detail to the data and update JSX here, so you could see different possible evolution paths */}
                {evolutionChain.length > 0 && 
                    <div className={styles['evolution-container']}>
                        <h2>Evolution</h2>
                        <div className={styles['evolution-grid']}>
                            {evolutionList}
                        </div>
                    </div>
                }
            </div>
        </>
    )
}