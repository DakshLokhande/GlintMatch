"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [deletingIds, setDeletingIds] = useState<string[]>([]);

  useEffect(() => {
    async function fetchUsers() {
      const res = await fetch("/api/users", { cache: "no-store" });
      const data = await res.json();
      setUsers(Array.isArray(data) ? data : []);
    }
    fetchUsers();
  }, []);

  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm("Are you sure you want to delete this user? This action cannot be undone.")) {
      return;
    }

    setDeletingIds((prev) => [...prev, userId]);
    const res = await fetch(`/api/users?userId=${encodeURIComponent(userId)}`, {
      method: "DELETE",
    });

    if (res.ok) {
      setUsers((current) => current.filter((user) => (user.userId || user._id) !== userId));
    } else {
      const data = await res.json().catch(() => null);
      alert(data?.error || "Failed to delete user.");
    }

    setDeletingIds((prev) => prev.filter((id) => id !== userId));
  };

  const filteredUsers = users.filter(user =>
    user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-5xl lg:max-w-6xl px-4 md:px-6 lg:px-8 py-16 md:py-24">
      <h1 className="text-3xl font-bold mb-8">Users Management</h1>

      <Card className="border border-white/10 bg-gradient-to-br from-gray-900 to-gray-950 shadow-md backdrop-blur-0">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">All Users</CardTitle>
          <Input
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-sm bg-gray-800 border-gray-700 text-white placeholder:text-gray-400"
          />
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left p-4 text-gray-300 font-medium">Name</th>
                  <th className="text-left p-4 text-gray-300 font-medium">Email</th>
                <th className="text-left p-4 text-gray-300 font-medium">Status</th>
                <th className="text-right p-4 text-gray-300 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user: any) => (
                  <tr key={user.userId || user._id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="p-4 text-white">{user.name || "N/A"}</td>
                    <td className="p-4 text-gray-300">{user.email}</td>
                    <td className="p-4">
                      <Badge variant={user.profileComplete ? "default" : "secondary"} className={user.profileComplete ? "bg-green-600 hover:bg-green-700" : ""}>
                        {user.profileComplete ? "Complete" : "Incomplete"}
                      </Badge>
                    </td>
                    <td className="p-4 text-right">
                      <Button
                        variant="destructive"
                        size="sm"
                        disabled={deletingIds.includes(user.userId || user._id)}
                        onClick={() => handleDeleteUser(user.userId || user._id)}
                      >
                        {deletingIds.includes(user.userId || user._id) ? "Deleting..." : "Delete"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}