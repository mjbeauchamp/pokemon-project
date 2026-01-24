import { Link } from "react-router";
import styles from "./PokemonCard.module.css";
import type { IPokemonWithDetails } from "../../types/pokemonTypes";

interface PokemonCardProps extends IPokemonWithDetails {
    isCurrentDetail?: boolean;
}

export default function PokemonCard(props: PokemonCardProps) {
    return (
        <div className={styles.card}>
            <Link to={`/${props.id}`} aria-disabled={props.isCurrentDetail} className={props.isCurrentDetail ? styles['link-disabled'] : '' }>
                {props.image ? <img src={props.image} /> : null}
                <p className={styles['card-title']}>{props.name}</p>
            </Link>
        </div>
    );
}