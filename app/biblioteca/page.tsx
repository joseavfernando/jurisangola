"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Download, BookOpen, Search } from "lucide-react";

type Category = {
  id: string;
  name: string;
};

type Book = {
  id: string;
  title: string;
  author: string | null;
  description: string | null;
  cover_url: string | null;
  file_url: string | null;
  published_year: number | null;
  book_categories: { name: string } | null;
  category_id: string | null;
};

export default function BibliotecaPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("all");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);

      const [booksRes, categoriesRes] = await Promise.all([
        supabase
          .from("books")
          .select("*, book_categories(name)")
          .eq("is_published", true)
          .order("title"),
        supabase.from("book_categories").select("id, name").order("name"),
      ]);

      setBooks((booksRes.data as Book[]) || []);
      setCategories((categoriesRes.data as Category[]) || []);
      setLoading(false);
    };

    fetchData();
  }, []);

  const filteredBooks = useMemo(() => {
    const term = search.trim().toLowerCase();

    return books.filter((book) => {
      const matchesCategory =
        categoryId === "all" || book.category_id === categoryId;

      const matchesSearch =
        term === "" ||
        book.title.toLowerCase().includes(term) ||
        (book.author || "").toLowerCase().includes(term);

      return matchesCategory && matchesSearch;
    });
  }, [books, search, categoryId]);

  return (
    <>
      <Header />

      <main className="pt-20 min-h-screen bg-[#F5F7FA]">
        {/* Hero */}
        <section className="bg-[#0A2540] py-16">
          <div className="max-w-5xl mx-auto px-4 text-center">
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Biblioteca Digital
            </h1>
            <p className="text-white/70 max-w-2xl mx-auto">
              Materiais e livros sobre Direito Angolano e Internacional ao teu
              alcance.
            </p>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 py-12">
          {/* Filtros */}
          <div className="bg-white rounded-2xl border border-gray-100 p-4 md:p-5 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Pesquisa */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pesquisar
                </label>
                <div className="relative">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Pesquisar por título ou autor..."
                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#C9A227]"
                  />
                </div>
              </div>

              {/* Categoria */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Categoria
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#C9A227]"
                >
                  <option value="all">Todas as categorias</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-3 text-sm text-gray-500">
              {loading
                ? "A carregar livros..."
                : `${filteredBooks.length} livro(s) encontrado(s)`}
            </div>
          </div>

          {/* Lista */}
          {loading ? (
            <div className="bg-white rounded-2xl p-12 text-center text-gray-500">
              A carregar biblioteca...
            </div>
          ) : filteredBooks.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center">
              <BookOpen className="mx-auto text-gray-300 mb-4" size={48} />
              <p className="text-gray-500">
                Nenhum livro encontrado com estes filtros.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredBooks.map((book) => (
                <div
                  key={book.id}
                  className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-md transition flex flex-col"
                >
                  {/* Capa */}
                  <div className="h-48 bg-gray-100 flex items-center justify-center overflow-hidden">
                    {book.cover_url ? (
                      <img
                        src={book.cover_url}
                        alt={book.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <BookOpen className="text-gray-300" size={48} />
                    )}
                  </div>

                  {/* Conteúdo */}
                  <div className="p-5 flex flex-col flex-1">
                    {book.book_categories?.name && (
                      <span className="text-xs font-medium text-[#C9A227] mb-2">
                        {book.book_categories.name}
                      </span>
                    )}

                    <h2 className="text-lg font-semibold text-[#0A2540] mb-1 line-clamp-2">
                      {book.title}
                    </h2>

                    {book.author && (
                      <p className="text-sm text-gray-500 mb-2">{book.author}</p>
                    )}

                    {book.description && (
                      <p className="text-sm text-gray-600 line-clamp-2 mb-4 flex-1">
                        {book.description}
                      </p>
                    )}

                    {book.file_url && (
                      <a
                        href={book.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 mt-auto bg-[#0A2540] text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-[#0A2540]/90 transition"
                      >
                        <Download size={16} />
                        Descarregar
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}