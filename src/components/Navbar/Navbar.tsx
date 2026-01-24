import { Link } from "react-router"
import styles from "./Navbar.module.css"

export default function Navbar() {
    return (
        <div className={styles["nav-container"]}>
            <nav>
                {/* Using ul isn't necessary here, but using it as an example for if there were multiple links */}
                <ul>
                    <li>
                        <Link to ="/" aria-label="Home">
                            <div className={styles.pokeball}>
                                {/* <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                                    <circle cx="50" cy="50" r="48" stroke="black" stroke-width="4" fill="none" />
                                    <circle cx="50" cy="50" r="48" fill="white" />
                                    <path d="M 50 2 A 48 48 0 0 0 2 50 L 98 50 A 48 48 0 0 0 50 2 Z" fill="#F93318" />
                                    <line x1="2" y1="50" x2="98" y2="50" stroke="black" stroke-width="6" />
                                    <circle cx="50" cy="50" r="12" fill="white" stroke="black" stroke-width="6" />
                                </svg> */}
                                <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                                    <circle cx="50" cy="50" r="48" fill="white" />
                                    <path d="M 50 2 A 48 48 0 0 0 2 50 L 98 50 A 48 48 0 0 0 50 2 Z" fill="currentColor" />
                                    <path d="M 50 98 A 48 48 0 0 1 2 50 L 98 50 A 48 48 0 0 1 50 98 Z" fill="currentColor" />
                                    <line x1="2" y1="50" x2="98" y2="50" stroke="#f5f5f5" strokeWidth="5" />
                                    <circle cx="50" cy="50" r="17" fill="currentColor" stroke="#f5f5f5" strokeWidth="5" />
                                </svg>
                                <span>Home</span>
                            </div>
                        </Link>
                    </li>
                </ul>
            </nav>
        </div>
    )
}