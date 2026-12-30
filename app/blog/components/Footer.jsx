import styles from './Footer.module.css';

/**
 * Rodapé do blog com o ano corrente calculado no momento da renderização.
 * @returns {React.ReactElement} Rodapé estático
 */
export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <p>&copy; {new Date().getFullYear()} Blog do Eliezer. Built with Next.js & CSS Modules.</p>
      </div>
    </footer>
  );
}
