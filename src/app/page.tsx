"use client";

import MenuSearch from "../components/menu-search";

export default function Home() {
  return (
    <main className="page-container">
      <section className="hero">
        <h1>Calo Search</h1>
        <p>Tìm nhanh tên thực đơn và tra định lượng Kcal từ file Excel.</p>
      </section>

      <section className="search-card">
        <MenuSearch />
      </section>
    </main>
  );
}
