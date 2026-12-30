import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  FolderOpen,
  RefreshCw,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import api from "../../services/api";
import AsyncActionButton from "../../components/common/AsyncActionButton";
import { sortCreatedItems } from "../../utils/sortCreatedItems";

const emptyForm = {
  name: "",
  description: "",
};

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-NG", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Date unavailable";

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("name_az");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/categories");
      setCategories(response.data.categories || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load categories. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (form.name.trim().length < 2) {
      setError("Category name must contain at least 2 characters.");
      return;
    }

    setSaving(true);

    try {
      if (editingId) {
        await api.patch(`/categories/${editingId}`, {
          name: form.name.trim(),
          description: form.description.trim(),
        });

        setMessage("Category updated successfully.");
      } else {
        await api.post("/categories", {
          name: form.name.trim(),
          description: form.description.trim(),
        });

        setMessage("Category created successfully.");
      }

      resetForm();
      await fetchCategories();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save this category."
      );
    } finally {
      setSaving(false);
    }
  };

  const startEditing = (category) => {
    setEditingId(category.id);
    setForm({
      name: category.name || "",
      description: category.description || "",
    });
    setError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleStatus = async (category) => {
    setActionId(category.id);
    setError("");
    setMessage("");

    try {
      await api.patch(`/categories/${category.id}`, {
        isActive: !category.isActive,
      });

      setMessage(
        category.isActive
          ? "Category deactivated."
          : "Category activated."
      );

      await fetchCategories();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update category status."
      );
    } finally {
      setActionId(null);
    }
  };

  const deleteCategory = async (category) => {
    const confirmed = window.confirm(
      `Delete "${category.name}"? This cannot be undone.`
    );

    if (!confirmed) return;

    setActionId(category.id);
    setError("");
    setMessage("");

    try {
      await api.delete(`/categories/${category.id}`);
      setMessage("Category deleted successfully.");
      await fetchCategories();

      if (editingId === category.id) {
        resetForm();
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete this category."
      );
    } finally {
      setActionId(null);
    }
  };

  const filteredCategories = sortCreatedItems(
    categories.filter((category) =>
      `${category.name} ${category.description || ""}`
        .toLowerCase()
        .includes(search.toLowerCase())
    ),
    sortOrder
  );

  return (
    <div className="mx-auto max-w-6xl space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-[#76528B]">
            PRODUCT ORGANIZATION
          </p>

          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#2D1A38] sm:text-3xl">
            Categories
          </h2>

          <p className="mt-2 max-w-xl text-sm leading-6 text-[#88798E]">
            Organize your products into clear groups so customers
            can find what they need.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchCategories}
          disabled={loading}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#E7DCEC] bg-white px-4 text-sm font-semibold text-[#67596D] transition hover:border-[#76528B] hover:text-[#76528B] disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </section>

      {(error || message) && (
        <div
          role="status"
          className={`flex items-start gap-3 rounded-lg border p-4 text-sm ${
            error
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-[#DCCBE5] bg-[#F5EFF8] text-[#76528B]"
          }`}
        >
          {error ? (
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
          ) : (
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          )}
          <span>{error || message}</span>
        </div>
      )}

      <section className="grid items-start gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-[#E7DCEC] bg-white p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-3 border-b border-[#EFE7F2] pb-5">
            <div>
              <h3 className="font-bold text-[#2D1A38]">
                {editingId ? "Edit category" : "Create category"}
              </h3>
              <p className="mt-1 text-xs text-[#A596AA]">
                {editingId
                  ? "Update the category information."
                  : "Add a new group to your catalogue."}
              </p>
            </div>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg p-2 text-[#88798E] hover:bg-[#F5EFF8]"
                aria-label="Cancel editing"
              >
                <X size={18} />
              </button>
            )}
          </div>

          <div className="mt-5 space-y-5">
            <div>
              <label
                htmlFor="category-name"
                className="mb-2 block text-sm font-semibold text-[#67596D]"
              >
                Category name
              </label>

              <input
                id="category-name"
                value={form.name}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
                required
                minLength={2}
                maxLength={80}
                placeholder="e.g. Smartphones"
                className="min-h-11 w-full rounded-lg border border-[#E7DCEC] px-3.5 text-sm text-[#2D1A38] outline-none transition placeholder:text-[#B6A9BA] focus:border-[#76528B] focus:ring-2 focus:ring-[#76528B]/10"
              />
            </div>

            <div>
              <label
                htmlFor="category-description"
                className="mb-2 block text-sm font-semibold text-[#67596D]"
              >
                Description
                <span className="ml-1 font-normal text-[#A596AA]">
                  (optional)
                </span>
              </label>

              <textarea
                id="category-description"
                value={form.description}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                maxLength={500}
                rows={4}
                placeholder="Describe the products in this category..."
                className="w-full resize-y rounded-lg border border-[#E7DCEC] px-3.5 py-3 text-sm text-[#2D1A38] outline-none transition placeholder:text-[#B6A9BA] focus:border-[#76528B] focus:ring-2 focus:ring-[#76528B]/10"
              />

              <p className="mt-1 text-right text-xs text-[#A596AA]">
                {form.description.length}/500
              </p>
            </div>

            <AsyncActionButton
              type="submit"
              disabled={saving}
              status={
                saving
                  ? "loading"
                  : error
                    ? "error"
                    : message
                      ? "success"
                      : "idle"
              }
              idleLabel={
                editingId ? "Save changes" : "Create category"
              }
              loadingLabel="Saving..."
              successLabel="Saved"
              errorLabel="Try again"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#76528B] px-5 text-sm font-semibold text-white transition duration-150 hover:bg-[#624276] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Plus size={17} />
              {editingId ? "Save changes" : "Create category"}
            </AsyncActionButton>
          </div>
        </form>

        <section className="overflow-hidden rounded-xl border border-[#E7DCEC] bg-white">
          <div className="flex flex-col gap-4 border-b border-[#EFE7F2] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <h3 className="font-bold text-[#2D1A38]">
                Your categories
              </h3>
              <p className="mt-1 text-xs text-[#A596AA]">
                {categories.length} categories created
              </p>
            </div>

            <div className="flex w-full flex-col gap-2 sm:max-w-[420px] sm:flex-row">
              <div className="relative flex-1">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A596AA]"
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search categories"
                  aria-label="Search categories"
                  className="min-h-10 w-full rounded-lg border border-[#E7DCEC] pl-9 pr-3 text-sm outline-none focus:border-[#76528B]"
                />
              </div>

              <select
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
                aria-label="Sort categories"
                className="min-h-10 rounded-lg border border-[#E7DCEC] bg-white px-3 text-sm text-[#67596D] outline-none focus:border-[#76528B]"
              >
                <option value="name_az">Name: A-Z</option>
                <option value="name_za">Name: Z-A</option>
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 p-12 text-sm text-[#88798E]">
              <LoaderCircle size={18} className="animate-spin" />
              Loading categories...
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <FolderOpen
                size={28}
                className="mx-auto text-[#A596AA]"
              />
              <h4 className="mt-4 text-sm font-bold text-[#2D1A38]">
                {search ? "No matching categories" : "No categories yet"}
              </h4>
              <p className="mx-auto mt-1 max-w-xs text-sm text-[#A596AA]">
                {search
                  ? "Try another search term."
                  : "Create your first category using the form."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#F0EAF2]">
              {filteredCategories.map((category) => (
                <article
                  key={category.id}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F0E6F4] text-[#76528B]">
                      <FolderOpen size={18} />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="truncate text-sm font-bold text-[#2D1A38]">
                          {category.name}
                        </h4>

                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                            category.isActive
                              ? "bg-[#F0E6F4] text-[#76528B]"
                              : "bg-[#F3F0F4] text-[#88798E]"
                          }`}
                        >
                          {category.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>

                      <p className="mt-1 line-clamp-2 text-sm text-[#88798E]">
                        {category.description || "No description provided."}
                      </p>
                      <p className="mt-2 text-xs text-[#A596AA]">
                        Created {formatDate(category.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleStatus(category)}
                      disabled={actionId === category.id}
                      className="min-h-9 rounded-lg border border-[#E7DCEC] px-3 text-xs font-semibold text-[#67596D] transition hover:border-[#76528B] hover:text-[#76528B] disabled:opacity-50"
                    >
                      {category.isActive ? "Deactivate" : "Activate"}
                    </button>

                    <button
                      type="button"
                      onClick={() => startEditing(category)}
                      aria-label={`Edit ${category.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E7DCEC] text-[#76528B] transition hover:bg-[#F5EFF8]"
                    >
                      <Pencil size={15} />
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteCategory(category)}
                      disabled={actionId === category.id}
                      aria-label={`Delete ${category.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#F0DCDC] text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      {actionId === category.id ? (
                        <LoaderCircle size={15} className="animate-spin" />
                      ) : (
                        <Trash2 size={15} />
                      )}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
    </div>
  );
}