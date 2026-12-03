import {
  AlertCircle,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Eye,
  FileText,
  Image,
  LoaderCircle,
  LogOut,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Trash2,
  X,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { FormEvent, ReactNode } from "react";

type Post = {
  id: number;
  title: string;
  slug: string;
  summary: string | null;
  content: string;
  author: string;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

type Section = {
  id: number;
  key_name: string;
  title: string;
  subtitle: string | null;
  content: string | null;
  image_url: string | null;
  order: number;
  is_active: boolean;
  updated_at: string;
};

type PostForm = {
  title: string;
  slug: string;
  author: string;
  summary: string;
  content: string;
  is_published: boolean;
};

type SectionForm = {
  key_name: string;
  title: string;
  subtitle: string;
  content: string;
  image_url: string;
  order: number;
  is_active: boolean;
};

type ApiError = {
  detail?: string;
};

const API_URL = (import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000").replace(
  /\/$/,
  "",
);

const demoPosts: Post[] = [
  {
    id: -1,
    title: "Una nueva mirada a lo esencial",
    slug: "una-nueva-mirada-a-lo-esencial",
    summary: "Ideas sencillas para construir experiencias digitales memorables.",
    content: "Contenido de demostración.",
    author: "María Nichan",
    is_published: true,
    created_at: "2025-02-14T10:30:00",
    updated_at: "2025-02-14T10:30:00",
  },
  {
    id: -2,
    title: "Diseñar con intención",
    slug: "disenar-con-intencion",
    summary: "Por qué cada detalle cuenta en una presencia digital.",
    content: "Contenido de demostración.",
    author: "Carlos Ríos",
    is_published: true,
    created_at: "2025-02-09T14:15:00",
    updated_at: "2025-02-09T14:15:00",
  },
  {
    id: -3,
    title: "Notas sobre lo que viene",
    slug: "notas-sobre-lo-que-viene",
    summary: "Un borrador de las ideas para nuestra próxima publicación.",
    content: "Contenido de demostración.",
    author: "María Nichan",
    is_published: false,
    created_at: "2025-02-02T09:00:00",
    updated_at: "2025-02-02T09:00:00",
  },
];

const demoSections: Section[] = [
  {
    id: -1,
    key_name: "hero",
    title: "Una marca con propósito",
    subtitle: "Hero principal",
    content: "",
    image_url: null,
    order: 0,
    is_active: true,
    updated_at: "",
  },
  {
    id: -2,
    key_name: "about",
    title: "Conoce nuestra historia",
    subtitle: "Sobre nosotros",
    content: "",
    image_url: null,
    order: 1,
    is_active: true,
    updated_at: "",
  },
  {
    id: -3,
    key_name: "services",
    title: "Soluciones pensadas para ti",
    subtitle: "Lo que hacemos",
    content: "",
    image_url: null,
    order: 2,
    is_active: true,
    updated_at: "",
  },
  {
    id: -4,
    key_name: "contact",
    title: "Hablemos de tu próximo proyecto",
    subtitle: "Ponte en contacto",
    content: "",
    image_url: null,
    order: 3,
    is_active: true,
    updated_at: "",
  },
];

const emptyPostForm: PostForm = {
  title: "",
  slug: "",
  author: "Admin",
  summary: "",
  content: "",
  is_published: true,
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!response.ok) {
    let detail = `La solicitud falló (${response.status}).`;
    try {
      const body = (await response.json()) as ApiError;
      if (body.detail) detail = body.detail;
    } catch {
      // Conserva el mensaje HTTP cuando la respuesta no incluye JSON.
    }
    throw new Error(detail);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function StatusBadge({
  active,
  activeLabel = "Publicado",
  inactiveLabel = "Borrador",
}: {
  active: boolean;
  activeLabel?: string;
  inactiveLabel?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
        active
          ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
          : "border-amber-500/20 bg-amber-500/10 text-amber-400"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          active ? "bg-emerald-400" : "bg-amber-400"
        }`}
      />
      {active ? activeLabel : inactiveLabel}
    </span>
  );
}

function IconButton({
  label,
  children,
  onClick,
  disabled,
  destructive = false,
}: {
  label: string;
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  destructive?: boolean;
}) {
  return (
    <button
      aria-label={label}
      title={label}
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`rounded-lg p-2 transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        destructive
          ? "text-zinc-500 hover:bg-red-500/10 hover:text-red-400"
          : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
      }`}
    >
      {children}
    </button>
  );
}

function Modal({
  title,
  description,
  onClose,
  children,
}: {
  title: string;
  description: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        aria-labelledby="modal-title"
        aria-modal="true"
        className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl"
        role="dialog"
      >
        <header className="flex items-start justify-between border-b border-zinc-800 px-6 py-5">
          <div>
            <h2 id="modal-title" className="text-lg font-semibold text-zinc-100">
              {title}
            </h2>
            <p className="mt-1 text-sm text-zinc-400">{description}</p>
          </div>
          <button
            aria-label="Cerrar modal"
            className="rounded-lg p-2 text-zinc-500 transition hover:bg-zinc-800 hover:text-zinc-100"
            onClick={onClose}
            type="button"
          >
            <X size={18} />
          </button>
        </header>
        {children}
      </section>
    </div>
  );
}

function Field({
  label,
  children,
  className = "",
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`block space-y-2 ${className}`}>
      <span className="text-sm font-medium text-zinc-300">{label}</span>
      {children}
    </label>
  );
}

const inputClass =
  "w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 transition focus:border-zinc-500 focus:outline-none";

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<"posts" | "sections">("posts");
  const [collapsed, setCollapsed] = useState(false);
  const [posts, setPosts] = useState<Post[]>(demoPosts);
  const [sections, setSections] = useState<Section[]>(demoSections);
  const [isDemo, setIsDemo] = useState(true);
  const [apiStatus, setApiStatus] = useState<"checking" | "connected" | "offline">(
    "checking",
  );
  const [loading, setLoading] = useState(true);
  const [retryToken, setRetryToken] = useState(0);
  const [search, setSearch] = useState("");
  const [postStatusFilter, setPostStatusFilter] = useState<
    "all" | "published" | "draft"
  >("all");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [sectionToggleId, setSectionToggleId] = useState<number | null>(null);
  const [postModal, setPostModal] = useState<Post | null | undefined>(undefined);
  const [postForm, setPostForm] = useState<PostForm>(emptyPostForm);
  const [postPreview, setPostPreview] = useState<Post | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<Post | null>(null);
  const [sectionModal, setSectionModal] = useState<Section | null>(null);
  const [createSectionOpen, setCreateSectionOpen] = useState(false);
  const [livePreviewOpen, setLivePreviewOpen] = useState(false);
  const [sectionForm, setSectionForm] = useState<SectionForm>({
    key_name: "",
    title: "",
    subtitle: "",
    content: "",
    image_url: "",
    order: 0,
    is_active: true,
  });
  const [newSectionForm, setNewSectionForm] = useState<SectionForm>({
    key_name: "",
    title: "",
    subtitle: "",
    content: "",
    image_url: "",
    order: 0,
    is_active: true,
  });

  const loadData = useCallback(async (signal: AbortSignal) => {
    setLoading(true);
    const [healthResult, postsResult, sectionsResult] = await Promise.allSettled([
      fetch(`${API_URL}/health`, { signal }),
      request<Post[]>("/api/v1/posts/?only_published=false", { signal }),
      request<Section[]>("/api/v1/sections/?only_active=false", { signal }),
    ]);

    if (signal.aborted) return;

    const connected =
      healthResult.status === "fulfilled" && healthResult.value.ok;
    setApiStatus(connected ? "connected" : "offline");

    if (postsResult.status === "fulfilled") {
      setPosts(postsResult.value);
    }
    if (sectionsResult.status === "fulfilled") {
      setSections(sectionsResult.value);
    }
    setIsDemo(
      !(
        connected &&
        postsResult.status === "fulfilled" &&
        sectionsResult.status === "fulfilled"
      ),
    );
    setLoading(false);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadData(controller.signal);
    return () => controller.abort();
  }, [loadData, retryToken]);

  const filteredPosts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return posts.filter((post) => {
      const matchesSearch =
        !query ||
        post.title.toLocaleLowerCase().includes(query) ||
        post.author.toLocaleLowerCase().includes(query);
      const matchesStatus =
        postStatusFilter === "all" ||
        (postStatusFilter === "published" && post.is_published) ||
        (postStatusFilter === "draft" && !post.is_published);
      return matchesSearch && matchesStatus;
    });
  }, [posts, postStatusFilter, search]);

  const sortedSections = useMemo(
    () => sections.slice().sort((first, second) => first.order - second.order),
    [sections],
  );

  const openNewPost = () => {
    setError("");
    setPostForm(emptyPostForm);
    setPostModal(null);
  };

  const openEditPost = (post: Post) => {
    setError("");
    setPostForm({
      title: post.title,
      slug: post.slug,
      author: post.author,
      summary: post.summary ?? "",
      content: post.content,
      is_published: post.is_published,
    });
    setPostModal(post);
  };

  const closePostModal = useCallback(() => setPostModal(undefined), []);

  const savePost = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isDemo) return;
    setBusy(true);
    setError("");
    const payload = {
      ...postForm,
      summary: postForm.summary || null,
      ...(postForm.slug.trim() ? { slug: postForm.slug.trim() } : {}),
    };
    if (!postForm.slug.trim()) delete (payload as Partial<typeof payload>).slug;
    try {
      if (postModal) {
        const updated = await request<Post>(`/api/v1/posts/${postModal.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setPosts((current) =>
          current.map((post) => (post.id === updated.id ? updated : post)),
        );
        setNotice("Publicación actualizada.");
      } else {
        const created = await request<Post>("/api/v1/posts/", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setPosts((current) => [created, ...current]);
        setNotice("Publicación creada.");
      }
      closePostModal();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "No se pudo guardar la publicación.",
      );
    } finally {
      setBusy(false);
    }
  };

  const removePost = async (post: Post) => {
    if (isDemo) return;
    setError("");
    setBusy(true);
    try {
      await request<{ message: string }>(`/api/v1/posts/${post.id}`, {
        method: "DELETE",
      });
      setPosts((current) => current.filter((item) => item.id !== post.id));
      setNotice("Publicación eliminada.");
      setDeleteConfirm(null);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "No se pudo eliminar la publicación.",
      );
    } finally {
      setBusy(false);
    }
  };

  const openEditSection = (section: Section) => {
    setError("");
    setSectionForm({
      key_name: section.key_name,
      title: section.title,
      subtitle: section.subtitle ?? "",
      content: section.content ?? "",
      image_url: section.image_url ?? "",
      order: section.order,
      is_active: section.is_active,
    });
    setSectionModal(section);
  };

  const openNewSection = () => {
    setError("");
    setNewSectionForm({
      key_name: "",
      title: "",
      subtitle: "",
      content: "",
      image_url: "",
      order: sections.length,
      is_active: true,
    });
    setCreateSectionOpen(true);
  };

  const closeSectionModal = useCallback(() => setSectionModal(null), []);
  const closeCreateSectionModal = useCallback(
    () => setCreateSectionOpen(false),
    [],
  );

  const saveSection = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!sectionModal || isDemo) return;
    setBusy(true);
    setError("");
    try {
      const updated = await request<Section>(
        `/api/v1/sections/${sectionModal.id}`,
        {
          method: "PUT",
          body: JSON.stringify({
            title: sectionForm.title,
            subtitle: sectionForm.subtitle || null,
            content: sectionForm.content || null,
            image_url: sectionForm.image_url || null,
            order: sectionForm.order,
            is_active: sectionForm.is_active,
          }),
        },
      );
      setSections((current) =>
        current.map((section) => (section.id === updated.id ? updated : section)),
      );
      setNotice("Sección actualizada.");
      closeSectionModal();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "No se pudo guardar la sección.",
      );
    } finally {
      setBusy(false);
    }
  };

  const createSection = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isDemo) return;
    setBusy(true);
    setError("");
    try {
      const created = await request<Section>("/api/v1/sections/", {
        method: "POST",
        body: JSON.stringify({
          ...newSectionForm,
          key_name: newSectionForm.key_name.trim(),
          subtitle: newSectionForm.subtitle || null,
          content: newSectionForm.content || null,
          image_url: newSectionForm.image_url || null,
        }),
      });
      setSections((current) => [...current, created]);
      setCreateSectionOpen(false);
      setNotice("Sección creada.");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "No se pudo crear la sección.",
      );
    } finally {
      setBusy(false);
    }
  };

  const toggleSection = async (section: Section) => {
    if (isDemo || sectionToggleId !== null) return;
    setSectionToggleId(section.id);
    setError("");
    try {
      const updated = await request<Section>(
        `/api/v1/sections/${section.id}`,
        {
          method: "PUT",
          body: JSON.stringify({ is_active: !section.is_active }),
        },
      );
      setSections((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
      setNotice(updated.is_active ? "Sección publicada." : "Sección inactivada.");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "No se pudo actualizar el estado de la sección.",
      );
    } finally {
      setSectionToggleId(null);
    }
  };

  const retryConnection = () => {
    setApiStatus("checking");
    setRetryToken((current) => current + 1);
  };

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(""), 3200);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {notice && (
        <div
          className="fixed right-5 top-5 z-[70] flex max-w-sm items-center gap-3 rounded-xl border border-emerald-500/20 bg-zinc-900 px-4 py-3 text-sm text-zinc-100 shadow-xl shadow-black/30"
          role="status"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400">
            <Check size={15} />
          </span>
          <span>{notice}</span>
          <button
            aria-label="Cerrar notificación"
            className="ml-2 text-zinc-500 hover:text-zinc-200"
            onClick={() => setNotice("")}
            type="button"
          >
            <X size={15} />
          </button>
        </div>
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-20 hidden flex-col border-r border-zinc-800 bg-zinc-950 transition-all duration-200 md:flex ${
          collapsed ? "w-[76px]" : "w-[252px]"
        }`}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-zinc-800 px-5">
          {!collapsed && (
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100 text-sm font-bold text-zinc-900">
                N
              </div>
              <span className="font-semibold tracking-tight">NichanCMS</span>
              <span className="rounded border border-zinc-800 px-1.5 py-0.5 text-[10px] font-medium text-zinc-500">
                v1.0.0
              </span>
            </div>
          )}
          {collapsed && (
            <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100 text-sm font-bold text-zinc-900">
              N
            </div>
          )}
          <button
            aria-label={collapsed ? "Expandir menú" : "Colapsar menú"}
            className={`rounded-md p-1.5 text-zinc-500 transition hover:bg-zinc-900 hover:text-zinc-100 ${
              collapsed ? "absolute -right-3 top-7 border border-zinc-800 bg-zinc-950" : ""
            }`}
            onClick={() => setCollapsed((value) => !value)}
            type="button"
          >
            {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
          </button>
        </div>

        <div className="px-3 pt-7">
          {!collapsed && (
            <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-600">
              Contenido
            </p>
          )}
          <nav aria-label="Navegación principal" className="space-y-1">
            <button
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                activeTab === "posts"
                  ? "bg-zinc-900 font-medium text-zinc-100"
                  : "text-zinc-500 hover:bg-zinc-900/70 hover:text-zinc-200"
              } ${collapsed ? "justify-center" : ""}`}
              onClick={() => setActiveTab("posts")}
              title={collapsed ? "Blog Posts" : undefined}
              type="button"
            >
              <FileText size={17} strokeWidth={1.8} />
              {!collapsed && "Blog Posts"}
            </button>
            <button
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                activeTab === "sections"
                  ? "bg-zinc-900 font-medium text-zinc-100"
                  : "text-zinc-500 hover:bg-zinc-900/70 hover:text-zinc-200"
              } ${collapsed ? "justify-center" : ""}`}
              onClick={() => setActiveTab("sections")}
              title={collapsed ? "Landing Sections" : undefined}
              type="button"
            >
              <Image size={17} strokeWidth={1.8} />
              {!collapsed && "Landing Sections"}
            </button>
          </nav>
        </div>

        <div className="mt-auto border-t border-zinc-800 p-4">
          <div
            className={`mb-4 flex items-center gap-2.5 rounded-lg bg-zinc-900/70 p-3 ${
              collapsed ? "justify-center px-2" : ""
            }`}
            title={collapsed ? `API ${API_URL}` : undefined}
          >
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                apiStatus === "connected"
                  ? "bg-emerald-400"
                  : apiStatus === "checking"
                    ? "animate-pulse bg-amber-400"
                      : "bg-red-500"
              }`}
            />
            {!collapsed && (
              <div className="min-w-0">
                  <p
                    className={`text-xs font-medium ${
                      apiStatus === "offline" ? "text-red-400" : "text-zinc-300"
                    }`}
                  >
                    {apiStatus === "connected"
                      ? "API Conectada"
                      : apiStatus === "checking"
                      ? "Conectando API"
                      : "API Desconectada"}
                </p>
                <p className="truncate text-[10px] text-zinc-600">{API_URL}</p>
              </div>
            )}
          </div>
          {apiStatus === "offline" && (
            <button
              className={`mb-3 flex w-full items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/5 px-3 py-2 text-xs text-red-300 transition hover:bg-red-500/10 disabled:opacity-50 ${
                collapsed ? "justify-center px-2" : ""
              }`}
              disabled={loading}
              onClick={retryConnection}
              title={collapsed ? "Reintentar conexión" : undefined}
              type="button"
            >
              <RefreshCw className={loading ? "animate-spin" : ""} size={14} />
              {!collapsed && "Reintentar conexión"}
            </button>
          )}
          <div className="space-y-1">
            <button
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-zinc-500 transition hover:bg-zinc-900 hover:text-zinc-200 ${
                collapsed ? "justify-center" : ""
              }`}
              title={collapsed ? "Ayuda" : undefined}
              type="button"
            >
              <CircleHelp size={16} />
              {!collapsed && "Ayuda"}
            </button>
            <button
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-zinc-500 transition hover:bg-zinc-900 hover:text-zinc-200 ${
                collapsed ? "justify-center" : ""
              }`}
              title={collapsed ? "Configuración" : undefined}
              type="button"
            >
              <Settings size={16} />
              {!collapsed && "Configuración"}
            </button>
          </div>
          {!collapsed && (
            <div className="mt-4 flex items-center gap-3 border-t border-zinc-800 pt-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-800 text-xs font-medium text-zinc-300">
                MN
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-zinc-300">María Nichan</p>
                <p className="truncate text-[10px] text-zinc-600">Administradora</p>
              </div>
              <button
                aria-label="Cerrar sesión"
                className="rounded p-1.5 text-zinc-600 hover:bg-zinc-900 hover:text-zinc-300"
                type="button"
              >
                <LogOut size={15} />
              </button>
            </div>
          )}
        </div>
      </aside>

      <main
        className={`min-h-screen transition-[padding] duration-200 ${
          collapsed ? "md:pl-[76px]" : "md:pl-[252px]"
        }`}
      >
        <header className="sticky top-0 z-10 flex h-[76px] items-center justify-between border-b border-zinc-800 bg-zinc-950/90 px-5 backdrop-blur md:px-10">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100 text-sm font-bold text-zinc-900 md:hidden">
              N
            </div>
            <div>
              <p className="text-xs text-zinc-500">Workspace / NichanCMS</p>
              <p className="mt-0.5 text-sm font-medium text-zinc-200">
                {activeTab === "posts" ? "Blog Posts" : "Landing Sections"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-zinc-700 hover:bg-zinc-900 hover:text-zinc-100"
              onClick={() => setLivePreviewOpen(true)}
              type="button"
            >
              <Eye size={14} />
              <span className="hidden sm:inline">Ver Sitio Live</span>
            </button>
            <a
              className="hidden items-center gap-1.5 text-xs text-zinc-500 transition hover:text-zinc-200 sm:flex"
              href={`${API_URL}/docs`}
              rel="noreferrer"
              target="_blank"
            >
              API Docs <ArrowUpRight size={13} />
            </a>
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900 text-[10px] font-semibold text-zinc-300">
              MN
            </div>
          </div>
        </header>

        <nav
          aria-label="Navegación de contenido"
          className="flex border-b border-zinc-800 px-5 md:hidden"
        >
          <button
            className={`flex items-center gap-2 border-b-2 px-3 py-3 text-xs font-medium ${
              activeTab === "posts"
                ? "border-zinc-200 text-zinc-100"
                : "border-transparent text-zinc-500"
            }`}
            onClick={() => setActiveTab("posts")}
            type="button"
          >
            <FileText size={14} />
            Blog Posts
          </button>
          <button
            className={`flex items-center gap-2 border-b-2 px-3 py-3 text-xs font-medium ${
              activeTab === "sections"
                ? "border-zinc-200 text-zinc-100"
                : "border-transparent text-zinc-500"
            }`}
            onClick={() => setActiveTab("sections")}
            type="button"
          >
            <Image size={14} />
            Landing Sections
          </button>
        </nav>
        <div className="mx-auto max-w-[1440px] px-5 py-8 md:px-10 md:py-10">
          {isDemo && (
            <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3.5 text-sm text-amber-200">
              <AlertCircle className="mt-0.5 shrink-0 text-amber-400" size={17} />
              <p>
                Mostrando datos de ejemplo. Inicia el backend en{" "}
                <span className="font-mono text-xs">{API_URL}</span> para cargar y
                editar contenido real.
              </p>
            </div>
          )}
          {error && (
            <div
              className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-300"
              role="alert"
            >
              <span className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 shrink-0" size={16} />
                {error}
              </span>
              <button
                aria-label="Cerrar error"
                className="text-red-400/70 hover:text-red-200"
                onClick={() => setError("")}
                type="button"
              >
                <X size={16} />
              </button>
            </div>
          )}
          {activeTab === "posts" ? (
            <section>
              <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div>
                  <div className="mb-3 flex items-center gap-2 text-xs text-zinc-500">
                    <span>Contenido</span>
                    <ChevronRight size={13} />
                    <span className="text-zinc-300">Publicaciones</span>
                  </div>
                  <h1 className="text-2xl font-semibold tracking-tight text-zinc-100 md:text-[28px]">
                    Publicaciones del Blog
                  </h1>
                  <p className="mt-2 text-sm text-zinc-500">
                    Crea, edita y organiza el contenido de tu blog.
                  </p>
                </div>
                <button
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-100 px-4 py-2.5 text-sm font-medium text-zinc-900 transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-40"
                  disabled={isDemo}
                  onClick={openNewPost}
                  type="button"
                >
                  <Plus size={16} />
                  Nueva Publicación
                </button>
              </div>

              <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <StatCard
                  label="Total publicaciones"
                  value={String(posts.length).padStart(2, "0")}
                  icon={<FileText size={16} />}
                />
                <StatCard
                  label="Publicadas"
                  value={String(posts.filter((post) => post.is_published).length).padStart(2, "0")}
                  icon={<Check size={16} />}
                />
                <StatCard
                  label="Borradores"
                  value={String(posts.filter((post) => !post.is_published).length).padStart(2, "0")}
                  icon={<MoreHorizontal size={16} />}
                />
              </div>

              <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/60">
                <div className="flex flex-col gap-3 border-b border-zinc-800 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                  <div>
                    <h2 className="text-sm font-medium text-zinc-200">Todas las publicaciones</h2>
                    <p className="mt-1 text-xs text-zinc-600">
                      Gestiona el contenido de tu sitio web.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <label className="relative w-full sm:max-w-[260px]">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600"
                        size={15}
                      />
                      <input
                        aria-label="Buscar por título o autor"
                        className="w-full rounded-lg border border-zinc-800 bg-zinc-950 py-2 pl-9 pr-3 text-xs text-zinc-200 placeholder:text-zinc-600 focus:border-zinc-600 focus:outline-none"
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Buscar por título o autor..."
                        value={search}
                      />
                    </label>
                    <select
                      aria-label="Filtrar publicaciones por estado"
                      className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-300 focus:border-zinc-600 focus:outline-none"
                      onChange={(event) =>
                        setPostStatusFilter(
                          event.target.value as "all" | "published" | "draft",
                        )
                      }
                      value={postStatusFilter}
                    >
                      <option value="all">Todos los estados</option>
                      <option value="published">Publicados</option>
                      <option value="draft">Borradores</option>
                    </select>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[790px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-zinc-800 bg-zinc-950/40 text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-600">
                        <th className="px-5 py-3.5">Título</th>
                        <th className="px-4 py-3.5">Slug</th>
                        <th className="px-4 py-3.5">Autor</th>
                        <th className="px-4 py-3.5">Estado</th>
                        <th className="px-4 py-3.5">Creación</th>
                        <th className="px-4 py-3.5 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/80">
                      {loading
                        ? Array.from({ length: 4 }, (_, index) => (
                            <tr className="animate-pulse" key={`post-skeleton-${index}`}>
                              <td className="px-5 py-5">
                                <div className="h-3 w-44 rounded bg-zinc-800" />
                                <div className="mt-2 h-2.5 w-56 rounded bg-zinc-800/70" />
                              </td>
                              <td className="px-4 py-5">
                                <div className="h-5 w-36 rounded bg-zinc-800" />
                              </td>
                              <td className="px-4 py-5">
                                <div className="h-3 w-20 rounded bg-zinc-800" />
                              </td>
                              <td className="px-4 py-5">
                                <div className="h-5 w-20 rounded-full bg-zinc-800" />
                              </td>
                              <td className="px-4 py-5">
                                <div className="h-3 w-20 rounded bg-zinc-800" />
                              </td>
                              <td className="px-4 py-5" />
                            </tr>
                          ))
                        : filteredPosts.map((post) => (
                        <tr className="group transition hover:bg-zinc-800/20" key={post.id}>
                          <td className="max-w-[260px] px-5 py-4">
                            <p className="truncate text-sm font-medium text-zinc-200">
                              {post.title}
                            </p>
                            <p className="mt-1 truncate text-xs text-zinc-600">
                              {post.summary || "Sin resumen"}
                            </p>
                          </td>
                          <td className="px-4 py-4">
                            <span className="rounded bg-zinc-800/70 px-2 py-1 font-mono text-[11px] text-zinc-400">
                              /{post.slug}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-xs text-zinc-400">{post.author}</td>
                          <td className="px-4 py-4">
                            <StatusBadge active={post.is_published} />
                          </td>
                          <td className="px-4 py-4 text-xs text-zinc-500">
                            {formatDate(post.created_at)}
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex justify-end gap-1">
                              <IconButton
                                label="Vista previa"
                                onClick={() => setPostPreview(post)}
                              >
                                <Eye size={15} />
                              </IconButton>
                              <IconButton
                                disabled={isDemo}
                                label="Editar publicación"
                                onClick={() => openEditPost(post)}
                              >
                                <Pencil size={15} />
                              </IconButton>
                              <IconButton
                                destructive
                                disabled={isDemo}
                                label="Eliminar publicación"
                                onClick={() => setDeleteConfirm(post)}
                              >
                                <Trash2 size={15} />
                              </IconButton>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {!loading && filteredPosts.length === 0 && (
                        <tr>
                          <td className="px-5 py-14 text-center" colSpan={6}>
                            <Search className="mx-auto mb-3 text-zinc-700" size={21} />
                            <p className="text-sm text-zinc-400">No se encontraron publicaciones</p>
                            <p className="mt-1 text-xs text-zinc-600">
                              Prueba con otro término de búsqueda.
                            </p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <div className="flex items-center justify-between border-t border-zinc-800 px-5 py-3.5">
                  <p className="text-xs text-zinc-600">
                    Mostrando <span className="text-zinc-400">{filteredPosts.length}</span> de{" "}
                    <span className="text-zinc-400">{posts.length}</span> publicaciones
                  </p>
                  <div className="flex gap-1">
                    <button
                      aria-label="Página anterior"
                      className="rounded-md border border-zinc-800 p-1.5 text-zinc-600"
                      disabled
                      type="button"
                    >
                      <ChevronLeft size={14} />
                    </button>
                    <button
                      aria-label="Página siguiente"
                      className="rounded-md border border-zinc-800 p-1.5 text-zinc-600"
                      disabled
                      type="button"
                    >
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </section>
          ) : (
            <section>
              <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div>
                  <div className="mb-3 flex items-center gap-2 text-xs text-zinc-500">
                    <span>Contenido</span>
                    <ChevronRight size={13} />
                    <span className="text-zinc-300">Landing Page</span>
                  </div>
                  <h1 className="text-2xl font-semibold tracking-tight text-zinc-100 md:text-[28px]">
                    Secciones de Landing
                  </h1>
                  <p className="mt-2 text-sm text-zinc-500">
                    Administra el contenido y el orden de tu página principal.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-2 text-xs text-zinc-400">
                    <Image size={15} className="text-zinc-500" />
                    {sections.length} secciones
                  </div>
                  <button
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-100 px-4 py-2.5 text-sm font-medium text-zinc-900 transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-40"
                    disabled={isDemo}
                    onClick={openNewSection}
                    type="button"
                  >
                    <Plus size={16} />
                    Nueva Sección
                  </button>
                </div>
              </div>

              <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <StatCard
                  label="Total secciones"
                  value={String(sections.length).padStart(2, "0")}
                  icon={<Image size={16} />}
                />
                <StatCard
                  label="Activas"
                  value={String(sections.filter((section) => section.is_active).length).padStart(2, "0")}
                  icon={<Check size={16} />}
                />
                <StatCard
                  label="Inactivas"
                  value={String(sections.filter((section) => !section.is_active).length).padStart(2, "0")}
                  icon={<MoreHorizontal size={16} />}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {loading
                  ? Array.from({ length: 4 }, (_, index) => (
                      <article
                        className="animate-pulse rounded-xl border border-zinc-800 bg-zinc-900/60 p-5"
                        key={`section-skeleton-${index}`}
                      >
                        <div className="flex justify-between">
                          <div className="h-6 w-16 rounded bg-zinc-800" />
                          <div className="h-6 w-20 rounded-full bg-zinc-800" />
                        </div>
                        <div className="mt-6 h-4 w-48 rounded bg-zinc-800" />
                        <div className="mt-2 h-3 w-32 rounded bg-zinc-800/70" />
                        <div className="mt-6 flex justify-between border-t border-zinc-800 pt-4">
                          <div className="h-3 w-14 rounded bg-zinc-800" />
                          <div className="h-7 w-28 rounded bg-zinc-800" />
                        </div>
                      </article>
                    ))
                  : sortedSections.map((section) => (
                    <article
                      className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 transition hover:border-zinc-700"
                      key={section.id}
                    >
                      <div className="flex items-start justify-between">
                        <span className="rounded-md border border-zinc-800 bg-zinc-950 px-2 py-1 font-mono text-[11px] text-zinc-400">
                          {section.key_name}
                        </span>
                        <StatusBadge
                          active={section.is_active}
                          activeLabel="Activo"
                          inactiveLabel="Inactivo"
                        />
                      </div>
                      <h2 className="mt-5 text-base font-medium text-zinc-100">
                        {section.title}
                      </h2>
                      <p className="mt-1 min-h-5 text-sm text-zinc-500">
                        {section.subtitle || "Sin subtítulo"}
                      </p>
                      <div className="mt-5 flex items-center justify-between border-t border-zinc-800 pt-4">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-zinc-600">
                            Orden <span className="ml-1 text-zinc-400">{section.order}</span>
                          </span>
                          <button
                            aria-checked={section.is_active}
                            aria-label={`Cambiar estado de ${section.key_name}`}
                            className={`relative h-6 w-11 rounded-full transition disabled:cursor-not-allowed disabled:opacity-50 ${
                              section.is_active ? "bg-emerald-600" : "bg-zinc-700"
                            }`}
                            disabled={isDemo || sectionToggleId !== null}
                            onClick={() => void toggleSection(section)}
                            role="switch"
                            type="button"
                          >
                            <span
                              className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-transform ${
                                section.is_active ? "translate-x-6" : "translate-x-1"
                              }`}
                            />
                            {sectionToggleId === section.id && (
                              <span className="absolute inset-0 flex items-center justify-center">
                                <LoaderCircle
                                  className="animate-spin text-white"
                                  size={12}
                                />
                              </span>
                            )}
                          </button>
                        </div>
                        <button
                          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-zinc-600 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
                          disabled={isDemo}
                          onClick={() => openEditSection(section)}
                          type="button"
                        >
                          <Pencil size={13} />
                          Editar Sección
                        </button>
                      </div>
                    </article>
                  ))}
              </div>
              {!loading && sections.length === 0 && (
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 py-16 text-center">
                  <Image className="mx-auto mb-3 text-zinc-700" size={24} />
                  <p className="text-sm text-zinc-400">No hay secciones para mostrar</p>
                </div>
              )}
            </section>
          )}
        </div>
      </main>

      {postModal !== undefined && (
        <Modal
          description={
            postModal
              ? "Actualiza los datos y la visibilidad de esta publicación."
              : "Completa los datos para crear una nueva publicación."
          }
          onClose={closePostModal}
          title={postModal ? "Editar publicación" : "Nueva publicación"}
        >
          <form className="space-y-5 px-6 py-5" onSubmit={(event) => void savePost(event)}>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field className="sm:col-span-2" label="Título">
                <input
                  className={inputClass}
                  minLength={1}
                  onChange={(event) =>
                    setPostForm((current) => ({ ...current, title: event.target.value }))
                  }
                  placeholder="Escribe el título de la publicación"
                  required
                  value={postForm.title}
                />
              </Field>
              <Field label="Slug (opcional)">
                <input
                  className={inputClass}
                  onChange={(event) =>
                    setPostForm((current) => ({ ...current, slug: event.target.value }))
                  }
                  placeholder="se-genera-desde-el-titulo"
                  value={postForm.slug}
                />
              </Field>
              <Field label="Autor">
                <input
                  className={inputClass}
                  onChange={(event) =>
                    setPostForm((current) => ({ ...current, author: event.target.value }))
                  }
                  required
                  value={postForm.author}
                />
              </Field>
              <Field className="sm:col-span-2" label="Resumen">
                <textarea
                  className={`${inputClass} min-h-20 resize-y`}
                  onChange={(event) =>
                    setPostForm((current) => ({ ...current, summary: event.target.value }))
                  }
                  placeholder="Una breve descripción para mostrar en listados"
                  rows={2}
                  value={postForm.summary}
                />
              </Field>
              <Field className="sm:col-span-2" label="Contenido">
                <textarea
                  className={`${inputClass} min-h-36 resize-y`}
                  minLength={1}
                  onChange={(event) =>
                    setPostForm((current) => ({ ...current, content: event.target.value }))
                  }
                  placeholder="Escribe el contenido de la publicación..."
                  required
                  rows={5}
                  value={postForm.content}
                />
              </Field>
            </div>
            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950/50 px-4 py-3">
              <span>
                <span className="block text-sm font-medium text-zinc-200">Publicado</span>
                <span className="mt-0.5 block text-xs text-zinc-500">
                  La publicación será visible en el sitio.
                </span>
              </span>
              <input
                checked={postForm.is_published}
                className="peer sr-only"
                onChange={(event) =>
                  setPostForm((current) => ({
                    ...current,
                    is_published: event.target.checked,
                  }))
                }
                type="checkbox"
              />
              <span className="relative h-6 w-11 rounded-full bg-zinc-700 transition peer-checked:bg-emerald-600 after:absolute after:left-1 after:top-1 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5" />
            </label>
            <div className="flex justify-end gap-2 border-t border-zinc-800 pt-5">
              <button
                className="rounded-lg px-4 py-2 text-sm text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
                onClick={closePostModal}
                type="button"
              >
                Cancelar
              </button>
              <button
                className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-900 transition hover:bg-zinc-200 disabled:opacity-60"
                disabled={busy}
                type="submit"
              >
                {busy && <LoaderCircle className="animate-spin" size={15} />}
                {postModal ? "Guardar cambios" : "Crear publicación"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {postPreview && (
        <Modal
          description="Vista previa del contenido de la publicación."
          onClose={() => setPostPreview(null)}
          title="Vista previa"
        >
          <article className="max-h-[70vh] overflow-y-auto px-6 py-7">
            <div className="mb-5 flex flex-wrap items-center gap-3">
              <StatusBadge active={postPreview.is_published} />
              <span className="text-xs text-zinc-500">
                {postPreview.author} · {formatDate(postPreview.created_at)}
              </span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
              {postPreview.title}
            </h1>
            {postPreview.summary && (
              <p className="mt-3 text-base leading-7 text-zinc-400">
                {postPreview.summary}
              </p>
            )}
            <div className="my-6 border-t border-zinc-800" />
            <p className="whitespace-pre-wrap text-sm leading-7 text-zinc-300">
              {postPreview.content}
            </p>
          </article>
        </Modal>
      )}

      {deleteConfirm && (
        <Modal
          description="Esta acción no se puede deshacer."
          onClose={() => setDeleteConfirm(null)}
          title="Eliminar publicación"
        >
          <div className="px-6 py-5">
            <p className="text-sm leading-6 text-zinc-300">
              ¿Seguro que deseas eliminar{" "}
              <span className="font-medium text-zinc-100">
                “{deleteConfirm.title}”
              </span>
              ?
            </p>
            {error && (
              <p className="mt-3 text-sm text-red-400" role="alert">
                {error}
              </p>
            )}
            <div className="mt-6 flex justify-end gap-2 border-t border-zinc-800 pt-5">
              <button
                className="rounded-lg px-4 py-2 text-sm text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
                disabled={busy}
                onClick={() => setDeleteConfirm(null)}
                type="button"
              >
                Cancelar
              </button>
              <button
                className="inline-flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-300 transition hover:bg-red-500/20 disabled:opacity-60"
                disabled={busy}
                onClick={() => void removePost(deleteConfirm)}
                type="button"
              >
                {busy && <LoaderCircle className="animate-spin" size={15} />}
                <Trash2 size={15} />
                Eliminar
              </button>
            </div>
          </div>
        </Modal>
      )}

      {createSectionOpen && (
        <Modal
          description="Define la clave y el contenido de la nueva sección."
          onClose={closeCreateSectionModal}
          title="Nueva sección"
        >
          <form
            className="space-y-5 px-6 py-5"
            onSubmit={(event) => void createSection(event)}
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Clave (key_name)">
                <input
                  className={inputClass}
                  maxLength={100}
                  onChange={(event) =>
                    setNewSectionForm((current) => ({
                      ...current,
                      key_name: event.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9_-]+/g, "-"),
                    }))
                  }
                  placeholder="hero, about, services"
                  required
                  value={newSectionForm.key_name}
                />
              </Field>
              <Field label="Orden">
                <input
                  className={inputClass}
                  min={0}
                  onChange={(event) =>
                    setNewSectionForm((current) => ({
                      ...current,
                      order: Number(event.target.value),
                    }))
                  }
                  type="number"
                  value={newSectionForm.order}
                />
              </Field>
              <Field className="sm:col-span-2" label="Título">
                <input
                  className={inputClass}
                  maxLength={255}
                  onChange={(event) =>
                    setNewSectionForm((current) => ({
                      ...current,
                      title: event.target.value,
                    }))
                  }
                  required
                  value={newSectionForm.title}
                />
              </Field>
              <Field className="sm:col-span-2" label="Subtítulo">
                <input
                  className={inputClass}
                  maxLength={255}
                  onChange={(event) =>
                    setNewSectionForm((current) => ({
                      ...current,
                      subtitle: event.target.value,
                    }))
                  }
                  value={newSectionForm.subtitle}
                />
              </Field>
              <Field className="sm:col-span-2" label="URL de imagen">
                <input
                  className={inputClass}
                  maxLength={500}
                  onChange={(event) =>
                    setNewSectionForm((current) => ({
                      ...current,
                      image_url: event.target.value,
                    }))
                  }
                  placeholder="https://..."
                  type="url"
                  value={newSectionForm.image_url}
                />
              </Field>
              <Field className="sm:col-span-2" label="Contenido">
                <textarea
                  className={`${inputClass} min-h-28 resize-y`}
                  onChange={(event) =>
                    setNewSectionForm((current) => ({
                      ...current,
                      content: event.target.value,
                    }))
                  }
                  rows={4}
                  value={newSectionForm.content}
                />
              </Field>
            </div>
            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950/50 px-4 py-3">
              <span>
                <span className="block text-sm font-medium text-zinc-200">
                  Sección activa
                </span>
                <span className="mt-0.5 block text-xs text-zinc-500">
                  Mostrarla en la Landing Page al crearla.
                </span>
              </span>
              <input
                checked={newSectionForm.is_active}
                className="peer sr-only"
                onChange={(event) =>
                  setNewSectionForm((current) => ({
                    ...current,
                    is_active: event.target.checked,
                  }))
                }
                type="checkbox"
              />
              <span className="relative h-6 w-11 rounded-full bg-zinc-700 transition peer-checked:bg-emerald-600 after:absolute after:left-1 after:top-1 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5" />
            </label>
            <div className="flex justify-end gap-2 border-t border-zinc-800 pt-5">
              <button
                className="rounded-lg px-4 py-2 text-sm text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
                onClick={closeCreateSectionModal}
                type="button"
              >
                Cancelar
              </button>
              <button
                className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-900 transition hover:bg-zinc-200 disabled:opacity-60"
                disabled={busy}
                type="submit"
              >
                {busy && <LoaderCircle className="animate-spin" size={15} />}
                Crear sección
              </button>
            </div>
          </form>
        </Modal>
      )}

      {sectionModal && (
        <Modal
          description={`Edita el contenido de la sección “${sectionModal.key_name}”.`}
          onClose={closeSectionModal}
          title="Editar sección"
        >
          <form className="space-y-5 px-6 py-5" onSubmit={(event) => void saveSection(event)}>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Clave">
                <input
                  className={`${inputClass} cursor-not-allowed text-zinc-500`}
                  disabled
                  value={sectionModal.key_name}
                />
              </Field>
              <Field label="Orden">
                <input
                  className={inputClass}
                  min={0}
                  onChange={(event) =>
                    setSectionForm((current) => ({
                      ...current,
                      order: Number(event.target.value),
                    }))
                  }
                  type="number"
                  value={sectionForm.order}
                />
              </Field>
              <Field className="sm:col-span-2" label="Título">
                <input
                  className={inputClass}
                  onChange={(event) =>
                    setSectionForm((current) => ({ ...current, title: event.target.value }))
                  }
                  required
                  value={sectionForm.title}
                />
              </Field>
              <Field className="sm:col-span-2" label="Subtítulo">
                <input
                  className={inputClass}
                  onChange={(event) =>
                    setSectionForm((current) => ({ ...current, subtitle: event.target.value }))
                  }
                  value={sectionForm.subtitle}
                />
              </Field>
              <Field className="sm:col-span-2" label="URL de imagen">
                <input
                  className={inputClass}
                  onChange={(event) =>
                    setSectionForm((current) => ({ ...current, image_url: event.target.value }))
                  }
                  placeholder="https://..."
                  type="url"
                  value={sectionForm.image_url}
                />
              </Field>
              <Field className="sm:col-span-2" label="Contenido">
                <textarea
                  className={`${inputClass} min-h-28 resize-y`}
                  onChange={(event) =>
                    setSectionForm((current) => ({ ...current, content: event.target.value }))
                  }
                  rows={4}
                  value={sectionForm.content}
                />
              </Field>
            </div>
            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950/50 px-4 py-3">
              <span>
                <span className="block text-sm font-medium text-zinc-200">Sección activa</span>
                <span className="mt-0.5 block text-xs text-zinc-500">
                  Mostrar esta sección en la Landing Page.
                </span>
              </span>
              <input
                checked={sectionForm.is_active}
                className="peer sr-only"
                onChange={(event) =>
                  setSectionForm((current) => ({
                    ...current,
                    is_active: event.target.checked,
                  }))
                }
                type="checkbox"
              />
              <span className="relative h-6 w-11 rounded-full bg-zinc-700 transition peer-checked:bg-emerald-600 after:absolute after:left-1 after:top-1 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5" />
            </label>
            <div className="flex justify-end gap-2 border-t border-zinc-800 pt-5">
              <button
                className="rounded-lg px-4 py-2 text-sm text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
                onClick={closeSectionModal}
                type="button"
              >
                Cancelar
              </button>
              <button
                className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-900 transition hover:bg-zinc-200 disabled:opacity-60"
                disabled={busy}
                type="submit"
              >
                {busy && <LoaderCircle className="animate-spin" size={15} />}
                Guardar cambios
              </button>
            </div>
          </form>
        </Modal>
      )}

      {livePreviewOpen && (
        <Modal
          description="Previsualización de las secciones activas en el orden de publicación."
          onClose={() => setLivePreviewOpen(false)}
          title="Vista previa del sitio"
        >
          <div className="max-h-[75vh] space-y-4 overflow-y-auto bg-zinc-950 p-5 sm:p-7">
            <div className="mb-6 flex items-center justify-between border-b border-zinc-800 pb-4">
              <span className="font-semibold tracking-tight text-zinc-100">
                Nichan<span className="text-zinc-500">.</span>
              </span>
              <span className="text-xs text-zinc-500">Vista de Landing Page</span>
            </div>
            {sortedSections
              .filter((section) => section.is_active)
              .map((section, index) => (
                <section
                  className={`overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/60 ${
                    index === 0 ? "p-7 sm:p-10" : "p-6"
                  }`}
                  key={section.id}
                >
                  {section.image_url && (
                    <img
                      alt=""
                      className="mb-5 max-h-56 w-full rounded-lg object-cover"
                      src={section.image_url}
                    />
                  )}
                  <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-600">
                    {section.key_name}
                  </p>
                  <h3
                    className={`font-semibold tracking-tight text-zinc-100 ${
                      index === 0 ? "text-2xl sm:text-3xl" : "text-lg"
                    }`}
                  >
                    {section.title}
                  </h3>
                  {section.subtitle && (
                    <p className="mt-2 text-sm text-zinc-400">{section.subtitle}</p>
                  )}
                  {section.content && (
                    <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-zinc-400">
                      {section.content}
                    </p>
                  )}
                </section>
              ))}
            {sortedSections.every((section) => !section.is_active) && (
              <div className="rounded-xl border border-dashed border-zinc-800 px-5 py-12 text-center text-sm text-zinc-500">
                No hay secciones activas para mostrar.
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-4">
      <div>
        <p className="text-xs text-zinc-500">{label}</p>
        <p className="mt-1.5 text-xl font-semibold tracking-tight text-zinc-100">{value}</p>
      </div>
      <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-500">
        {icon}
      </span>
    </div>
  );
}
