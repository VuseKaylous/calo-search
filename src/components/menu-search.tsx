"use client";

import { useEffect, useMemo, useState } from "react";
import type { MenuItem } from "../lib/menu";

export default function MenuSearch() {
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch("/api/menu");
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = await res.json();
        setItems(data.items ?? []);
      } catch (err) {
        setError("Không thể tải dữ liệu thực đơn.");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const results = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) {
      return items;
    }

    return items.filter((item) => item.name.toLowerCase().includes(normalizedQuery));
  }, [items, query]);

  return (
    <div>
      <label htmlFor="menu-search" className="label">
        Tên thực đơn
      </label>
      <input
        id="menu-search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Nhập tên món ăn hoặc phần của tên..."
        className="search-input"
      />

      <div className="summary">
        {loading ? (
          <p>Đang tải dữ liệu...</p>
        ) : error ? (
          <p>{error}</p>
        ) : query ? (
          <p>Hiển thị {results.length} kết quả cho "{query}".</p>
        ) : (
          <p>Tổng {items.length} thực đơn đã nạp.</p>
        )}
      </div>

      <div className="results">
        {loading ? null : error ? null : results.length === 0 ? (
          <p className="no-results">Không tìm thấy thực đơn phù hợp.</p>
        ) : (
          <ul>
            {results.map((item) => (
              <li key={item.name} className="result-item">
                <div className="result-title">{item.name}</div>
                <div className="result-meta">
                  {item.kcal != null ? `${item.kcal} Kcal` : "Kcal chưa xác định"}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
