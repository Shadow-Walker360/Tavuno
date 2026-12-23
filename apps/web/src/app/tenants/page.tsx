import type { Metadata } from "next";
import styles from "./tenants.module.css";

export const metadata: Metadata = {
    title: "Choose a Businnes",
};

//Previvous data only. Replace it with the singed-in user's memberships
//when the API integgration is ready

const sampleBusinesses = [
    { id: "sample-2", name: "city Market", role: "Manager"},
];

export default function TenantsPage(){
    return(
        <main className= {styles.page}>
            <section className={styles.panel} aria-labelledby="page-title">
                <p className={styles.brand}>Tavuno</p>
                <h1 id="page-title">Choose a business</h1>
                <p className= {styles.description}>
                    Preview the businesses you could switch between
                </p>

                <ul className={styles.businesses}>
                    {sampleBusinesses.map ((business) => (
                        <li key={business.id} className={styles.business}>
                            <span>{business.name}</span>
                            <span className={styles.role}>{business.role}</span>
                        </li>
                    ))}
                </ul>
                
                <p className={styles.note}>
                    Preview only -Business switching is not connected yet
                </p>
            </section>
        </main>
    )
}