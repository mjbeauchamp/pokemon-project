export interface IPokemon {
    name: string;
    url: string;
}

export interface IPokemonWithDetails extends IPokemon {
    image?: string;
    id?: number;
    sound?: string;
    types?: string[]
}

export interface IEvolutionSpecies {
    name: string;
}

export interface IEvolutionChainNode {
    species: IEvolutionSpecies;
    evolves_to: IEvolutionChainNode[];
}