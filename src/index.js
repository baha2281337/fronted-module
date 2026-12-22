import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Link, useParams } from "react-router-dom";
import axios from "axios";
import "./styles.css";

const API = "http://localhost:3001/products";
const categories = ["Все", "Спорткары", "Седаны", "Внедорожники"];
const price = value => new Intl.NumberFormat("ru-RU").format(value) + " $";

function ProductCard({ item }) {
  return <Link className="card" to={`/product/${item.id}`}>
    <div className="photo"><img src={item.image} alt={item.title}/><span className="tag">{item.category}</span></div>
    <div className="card-body"><div className="card-top"><h2>{item.title}</h2><span style={{color: item.rating > 4.5 ? "#23835b" : "#b36b19"}}>★ {item.rating}</span></div>
    <p className="price">{price(item.price)}</p><span className="more">Подробнее ↗</span></div>
  </Link>;
}

function Catalog() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [category, setCategory] = useState("Все");
  useEffect(() => {
    axios.get(API).then(res => setItems(res.data)).catch(() => setError(true)).finally(() => setLoading(false));
  }, []);
  const filtered = category === "Все" ? items : items.filter(item => item.category === category);
  return <main className="wrap">
    <section className="intro"><div className="eyebrow">АВТОМОБИЛЬНАЯ КОЛЛЕКЦИЯ</div>
      <h1>Каталог автомобилей</h1><p>Выберите автомобиль и откройте его страницу, чтобы узнать больше.</p></section>
    <section><div className="section-head"><h2>Все автомобили</h2><span>{loading ? "…" : `${filtered.length} моделей`}</span></div>
      <div className="filters">{categories.map(c => <button key={c} className={category === c ? "active" : ""} onClick={() => setCategory(c)}>{c}</button>)}</div>
      {loading ? <p className="notice">Загрузка...</p> : error ? <p className="notice">Не удалось загрузить каталог. Запустите сервер на порту 3001.</p> :
      <div className="grid">{filtered.map(item => <ProductCard key={item.id} item={item}/>)}</div>}
    </section>
  </main>;
}

function Product() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  useEffect(() => {
    setLoading(true); setError(false);
    axios.get(`${API}/${id}`).then(res => setItem(res.data)).catch(() => setError(true)).finally(() => setLoading(false));
  }, [id]);
  return <main className="wrap detail"><Link className="back" to="/">← Назад в каталог</Link>
    {loading ? <p className="notice">Загрузка...</p> : error || !item ? <p className="notice">Автомобиль не найден или сервер недоступен.</p> :
    <article className="detail-card"><img src={item.image} alt={item.title}/><div className="detail-body">
      <div className="eyebrow">{item.category}</div><h1>{item.title}</h1><p className="price">{price(item.price)}</p>
      <p style={{color: item.inStock ? "green" : "red"}}>{item.inStock ? "В наличии" : "Нет в наличии"}</p>
      <p>{item.description}</p><p>★ {item.rating}</p></div></article>}
  </main>;
}

function App() {
  return <BrowserRouter><header><div className="wrap nav"><Link to="/" className="brand"><span className="mark">M</span> Motor Archive</Link><Link to="/">Каталог</Link></div></header>
    <Routes><Route path="/" element={<Catalog/>}/><Route path="/product/:id" element={<Product/>}/><Route path="*" element={<main className="wrap notice"><h1>404 Не найдено</h1><Link to="/">На главную</Link></main>}/></Routes>
  </BrowserRouter>;
}
createRoot(document.getElementById("root")).render(<App/>);
