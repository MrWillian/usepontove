// In-memory stand-in for the slice of SupabaseClient the pecas code uses (AD-003).
// Cast with `as unknown as SupabaseClient` where a real client type is expected.

export type FakeOp =
  | "select"
  | "insert"
  | "update"
  | "delete"
  | "upload"
  | "remove"
  | "getClaims"
  | "signInWithPassword"
  | "signOut";

export type FakeError = { message: string; code?: string };
type Row = Record<string, unknown>;

export const FAKE_STORAGE_BASE =
  "https://fake.supabase.test/storage/v1/object/public/pecas";

export function createFakeSupabase(
  options: {
    rows?: Row[];
    userId?: string | null;
    credentials?: { email: string; password: string; userId?: string };
  } = {},
) {
  const state = {
    rows: [...(options.rows ?? [])] as Row[],
    files: new Map<string, unknown>(),
    userId: (options.userId ?? null) as string | null,
  };
  // A switch per operation: `true` or an error makes the operation return { error }.
  const fail: Partial<Record<FakeOp, boolean | FakeError>> = {};
  let clock = 0;

  const failure = (op: FakeOp): FakeError | null => {
    const f = fail[op];
    if (!f) return null;
    return f === true ? { message: `fake ${op} failed` } : f;
  };

  function table() {
    let op: "select" | "insert" | "update" | "delete" = "select";
    let payload: Row | undefined;
    let wantRows = true;
    const filters: [string, unknown][] = [];
    let ordering: { column: string; ascending: boolean } | null = null;
    let one = false;

    const run = () => {
      const error = failure(op);
      if (error) return { data: null, error };
      const matches = (r: Row) => filters.every(([c, v]) => r[c] === v);
      let result: Row[];
      if (op === "insert") {
        const now = new Date(Date.UTC(2026, 0, 1) + clock++ * 1000).toISOString();
        const row: Row = {
          id: crypto.randomUUID(),
          created_at: now,
          updated_at: now,
          ...payload,
        };
        state.rows.push(row);
        result = [row];
      } else if (op === "update") {
        result = state.rows.filter(matches);
        result.forEach((r) => Object.assign(r, payload));
      } else if (op === "delete") {
        result = state.rows.filter(matches);
        state.rows = state.rows.filter((r) => !matches(r));
      } else {
        result = state.rows.filter(matches);
      }
      if (ordering) {
        const { column, ascending } = ordering;
        result = [...result].sort((a, b) => {
          const x = String(a[column]);
          const y = String(b[column]);
          return (x < y ? -1 : x > y ? 1 : 0) * (ascending ? 1 : -1);
        });
      }
      if (!wantRows) return { data: null, error: null };
      if (one) {
        return result.length === 1
          ? { data: result[0], error: null }
          : { data: null, error: { message: "expected a single row", code: "PGRST116" } };
      }
      return { data: result, error: null };
    };

    const builder = {
      select() {
        wantRows = true;
        return builder;
      },
      insert(row: Row) {
        op = "insert";
        payload = row;
        wantRows = false;
        return builder;
      },
      update(patch: Row) {
        op = "update";
        payload = patch;
        wantRows = false;
        return builder;
      },
      delete() {
        op = "delete";
        wantRows = false;
        return builder;
      },
      eq(column: string, value: unknown) {
        filters.push([column, value]);
        return builder;
      },
      order(column: string, opts?: { ascending?: boolean }) {
        ordering = { column, ascending: opts?.ascending ?? true };
        return builder;
      },
      single() {
        one = true;
        return builder;
      },
      then<T>(
        onFulfilled: (v: ReturnType<typeof run>) => T,
        onRejected?: (e: unknown) => T,
      ) {
        return Promise.resolve().then(run).then(onFulfilled, onRejected);
      },
    };
    return builder;
  }

  const storage = {
    from(bucket: string) {
      if (bucket !== "pecas") throw new Error(`fake has no bucket ${bucket}`);
      return {
        async upload(path: string, file: unknown) {
          const error = failure("upload");
          if (error) return { data: null, error };
          state.files.set(path, file);
          return { data: { path }, error: null };
        },
        async remove(paths: string[]) {
          const error = failure("remove");
          if (error) return { data: null, error };
          paths.forEach((p) => state.files.delete(p));
          return { data: paths.map((name) => ({ name })), error: null };
        },
        getPublicUrl(path: string) {
          return { data: { publicUrl: `${FAKE_STORAGE_BASE}/${path}` } };
        },
      };
    },
  };

  const auth = {
    async getClaims() {
      const error = failure("getClaims");
      if (error) return { data: null, error };
      return {
        data: { claims: state.userId ? { sub: state.userId } : null },
        error: null,
      };
    },
    async signInWithPassword(c: { email: string; password: string }) {
      const error = failure("signInWithPassword");
      if (error) return { data: { user: null }, error };
      const ok = options.credentials;
      if (!ok || ok.email !== c.email || ok.password !== c.password) {
        return {
          data: { user: null },
          error: { message: "Invalid login credentials" },
        };
      }
      state.userId = ok.userId ?? "fake-user";
      return { data: { user: { id: state.userId } }, error: null };
    },
    async signOut() {
      const error = failure("signOut");
      if (error) return { error };
      state.userId = null;
      return { error: null };
    },
  };

  const client = {
    from(name: string) {
      if (name !== "pecas") throw new Error(`fake has no table ${name}`);
      return table();
    },
    storage,
    auth,
  };

  return { client, state, fail };
}
