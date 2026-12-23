import Footer from "@/components/Footer/Footer";
import Header from "@/components/Header/Header";
import styles from "./styles.module.css";

export default function PageTemplate({ children }) {
  return (
    <div className={styles.page}>
      <Header />
      <main className={styles.main}>{children}</main>
      <Footer />
    </div>
  );
}
