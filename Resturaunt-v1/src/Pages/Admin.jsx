import { useEffect, useState } from "react";
import { toast } from "sonner";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function Admin() {
  const [users, setUsers] = useState([]);
  const [editingUserId, setEditingUserId] = useState("");
  const [editedAccount, setEditedAccount] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [savingUserId, setSavingUserId] = useState("");
  const [deletingUserId, setDeletingUserId] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadUsers() {
      try {
        const response = await fetch(`${API_URL}/api/admin/users`, {
          credentials: "include",
        });
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error || "Could not load accounts.");
        }
        if (isMounted) {
          setUsers(result.users);
        }
      } catch {
        if (isMounted) {
          toast.error("Could not load accounts.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadUsers();
    return () => {
      isMounted = false;
    };
  }, []);

  function startEditing(user) {
    setEditingUserId(user.id);
    setEditedAccount({ name: user.name, email: user.email, role: user.role });
  }

  function cancelEditing() {
    setEditingUserId("");
    setEditedAccount(null);
  }

  async function saveAccount(user) {
    if (!editedAccount) {
      return;
    }

    setSavingUserId(user.id);

    try {
      const response = await fetch(`${API_URL}/api/admin/users/${encodeURIComponent(user.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(editedAccount),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Could not update this account.");
      }

      setUsers((currentUsers) =>
        currentUsers.map((currentUser) =>
          currentUser.id === result.user.id ? result.user : currentUser,
        ),
      );
      setEditingUserId("");
      setEditedAccount(null);
      toast.success("Account details updated.");
    } catch {
      toast.error("Could not update account.");
    } finally {
      setSavingUserId("");
    }
  }

  async function deleteAccount(user) {
    if (!window.confirm(`Permanently delete ${user.name}'s account? This cannot be undone.`)) {
      return;
    }

    setDeletingUserId(user.id);

    try {
      const response = await fetch(`${API_URL}/api/admin/users/${encodeURIComponent(user.id)}`, {
        method: "DELETE",
        credentials: "include",
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Could not delete this account.");
      }

      setUsers((currentUsers) => currentUsers.filter((currentUser) => currentUser.id !== result.id));
      if (editingUserId === user.id) {
        cancelEditing();
      }
      toast.success("Account deleted.");
    } catch {
      toast.error("Could not delete account.");
    } finally {
      setDeletingUserId("");
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-10">
      <h1 className="text-3xl font-extrabold">Accounts</h1>
      <p className="mt-2 text-gray-600">
        Edit customer and kitchen accounts. Admin access is managed separately.
      </p>

      {isLoading ? (
        <p className="mt-8">Loading accounts...</p>
      ) : users.length === 0 ? (
        <p className="mt-8 rounded-lg bg-gray-50 p-6 text-gray-600">No customer accounts yet.</p>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full min-w-[900px] border-collapse text-left">
            <thead className="bg-gray-100 text-sm">
              <tr>
                <th scope="col" className="px-5 py-3">Name</th>
                <th scope="col" className="px-5 py-3">Email</th>
                <th scope="col" className="px-5 py-3">Role</th>
                <th scope="col" className="px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const isEditing = editingUserId === user.id;
                const isSaving = savingUserId === user.id;
                const isDeleting = deletingUserId === user.id;
                const isBusy = isSaving || isDeleting;

                return (
                  <tr key={user.id} className="border-t border-gray-200">
                    <td className="px-5 py-4 font-semibold">
                      {isEditing ? (
                        <input
                          type="text"
                          aria-label={`Name for ${user.name}`}
                          value={editedAccount?.name ?? user.name}
                          maxLength={100}
                          onChange={(event) =>
                            setEditedAccount((current) => ({ ...current, name: event.target.value }))
                          }
                          className="w-full rounded border border-gray-300 px-3 py-2 font-normal"
                        />
                      ) : (
                        user.name
                      )}
                    </td>
                    <td className="px-5 py-4">
                      {isEditing ? (
                        <input
                          type="email"
                          aria-label={`Email for ${user.name}`}
                          value={editedAccount?.email ?? user.email}
                          maxLength={254}
                          onChange={(event) =>
                            setEditedAccount((current) => ({ ...current, email: event.target.value }))
                          }
                          className="w-full rounded border border-gray-300 px-3 py-2"
                        />
                      ) : (
                        user.email
                      )}
                    </td>
                    <td className="px-5 py-4">
                      {isEditing ? (
                        <select
                          aria-label={`Role for ${user.name}`}
                          value={editedAccount?.role ?? user.role}
                          onChange={(event) =>
                            setEditedAccount((current) => ({ ...current, role: event.target.value }))
                          }
                          className="rounded border border-gray-300 bg-white px-3 py-2"
                        >
                          <option value="customer">Customer</option>
                          <option value="kitchen">Kitchen</option>
                        </select>
                      ) : (
                        user.role === "kitchen" ? "Kitchen" : "Customer"
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        {isEditing ? (
                          <>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => saveAccount(user)}
                              className="rounded bg-black px-3 py-2 text-sm font-bold text-white disabled:opacity-50"
                            >
                              {isSaving ? "Saving..." : "Save"}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={cancelEditing}
                              className="rounded bg-gray-200 px-3 py-2 text-sm font-bold text-black disabled:opacity-50"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => startEditing(user)}
                            className="rounded bg-gray-200 px-3 py-2 text-sm font-bold text-black disabled:opacity-50"
                          >
                            Edit
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => deleteAccount(user)}
                          className="rounded bg-red-700 px-3 py-2 text-sm font-bold text-white disabled:opacity-50"
                        >
                          {isDeleting ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
