import { Link } from "react-router";
import styles from "./PokemonCard.module.css";
import type { IPokemonWithDetails } from "../../types/pokemonTypes";

interface PokemonCardProps extends IPokemonWithDetails {
    isCurrentDetail?: boolean;
    header3?: boolean;
}

export default function PokemonCard(props: PokemonCardProps) {

    return (
        <div className={`${styles.card} ${props.isCurrentDetail ? styles['link-disabled'] : ''}`}>
            <Link to={`/${props.id}`} aria-disabled={props.isCurrentDetail} className={props.isCurrentDetail ? styles['link-disabled'] : '' }>
                {props.image ? 
                    <div className={styles['image-container']}>
                        <img src={props.image} alt={props.name} />
                    </div>
                : null}

                <div className={styles.stats}>
                    {props.header3 ? 
                        <h3 className={styles['card-title']}>{props.name}</h3> : 
                        <h2 className={styles['card-title']}>{props.name}</h2>
                    }

                    {/* 
                        TODO IN PRODUCTION: I'd update so types had specific colors associated with them,
                        which would allow for different type background colors.
                    */}
                    {props.types && <>                
                        <ul className={styles['type-list']}>
                            {props.types.map((type) => {
                                return (
                                    <li key={type}>
                                        <span>{type}</span>
                                    </li>
                                )
                            })}
                        </ul>
                    </>}
                </div>
            </Link>
        </div>
    );
}