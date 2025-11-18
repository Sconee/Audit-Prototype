import { Edit, Trash2, UserPlus, Search } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { useState } from "react";

interface User {
  id: string;
  name: string;
  role: string;
  email: string;
  department: string;
  status: "Active" | "Inactive" | "Pending";
}

const mockUsers: User[] = [
  {
    id: "1",
    name: "John Mwangi",
    role: "Admin",
    email: "john.mwangi@hakikisha.com",
    department: "IT",
    status: "Active"
  },
  {
    id: "2",
    name: "Sarah Kamau",
    role: "Internal Auditor",
    email: "sarah.kamau@hakikisha.com",
    department: "Finance",
    status: "Active"
  },
  {
    id: "3",
    name: "David Ochieng",
    role: "External Auditor",
    email: "david.ochieng@hakikisha.com",
    department: "Operations",
    status: "Active"
  },
  {
    id: "4",
    name: "Mary Wanjiku",
    role: "Internal Auditor",
    email: "mary.wanjiku@hakikisha.com",
    department: "HR",
    status: "Active"
  },
  {
    id: "5",
    name: "Peter Kimani",
    role: "Internal Auditor",
    email: "peter.kimani@hakikisha.com",
    department: "Finance",
    status: "Inactive"
  },
  {
    id: "6",
    name: "Grace Akinyi",
    role: "External Auditor",
    email: "grace.akinyi@hakikisha.com",
    department: "IT",
    status: "Pending"
  },
  {
    id: "7",
    name: "James Mutua",
    role: "Admin",
    email: "james.mutua@hakikisha.com",
    department: "Operations",
    status: "Active"
  },
  {
    id: "8",
    name: "Alice Njeri",
    role: "Internal Auditor",
    email: "alice.njeri@hakikisha.com",
    department: "Finance",
    status: "Active"
  },
];

export function UserManagementContent() {
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [searchTerm, setSearchTerm] = useState("");

  const handleEdit = (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (user) {
      alert(`Editing user: ${user.name}`);
    }
  };

  const handleDelete = (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (user && confirm(`Are you sure you want to delete ${user.name}?`)) {
      setUsers(users.filter(u => u.id !== userId));
    }
  };

  const handleAddUser = () => {
    alert("Add new user functionality");
  };

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active":
        return "bg-green-100 text-green-700";
      case "Inactive":
        return "bg-red-100 text-red-700";
      case "Pending":
        return "bg-yellow-100 text-yellow-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "Admin":
        return "bg-purple-100 text-purple-700";
      case "Internal Auditor":
        return "bg-blue-100 text-blue-700";
      case "External Auditor":
        return "bg-cyan-100 text-cyan-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="px-6 py-6">
      <div className="border-t-2 border-b-2 border-dashed border-[#8b5a9e] py-3 mb-6">
        <h2 className="text-center text-[#1a0a1f]">User Table</h2>
      </div>

      {/* User Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl p-6 shadow-lg">
          <p className="text-[#717182] mb-2" style={{ fontFamily: 'var(--font-secondary)' }}>Total Users</p>
          <p className="text-[#1a0a1f] text-2xl">{users.length}</p>
        </div>
        <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl p-6 shadow-lg">
          <div className="flex items-center gap-2 mb-2">
            <div className="h-3 w-3 rounded-full bg-green-500"></div>
            <p className="text-[#717182]" style={{ fontFamily: 'var(--font-secondary)' }}>Active Users</p>
          </div>
          <p className="text-[#1a0a1f] text-2xl">
            {users.filter(u => u.status === "Active").length}
          </p>
        </div>
        <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl p-6 shadow-lg">
          <div className="flex items-center gap-2 mb-2">
            <div className="h-3 w-3 rounded-full bg-red-500"></div>
            <p className="text-[#717182]" style={{ fontFamily: 'var(--font-secondary)' }}>Inactive Users</p>
          </div>
          <p className="text-[#1a0a1f] text-2xl">
            {users.filter(u => u.status === "Inactive").length}
          </p>
        </div>
        <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl p-6 shadow-lg">
          <div className="flex items-center gap-2 mb-2">
            <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
            <p className="text-[#717182]" style={{ fontFamily: 'var(--font-secondary)' }}>Pending Users</p>
          </div>
          <p className="text-[#1a0a1f] text-2xl">
            {users.filter(u => u.status === "Pending").length}
          </p>
        </div>
      </div>

      {/* Search and Add User */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[#717182]" />
          <Input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-white border-2 border-[#c8a2d0] rounded-lg focus:ring-2 focus:ring-[#8b5a9e]"
          />
        </div>
        <Button
          onClick={handleAddUser}
          className="bg-[#1a0a1f] hover:bg-[#2a1a2f] text-white rounded-lg px-6 py-2 flex items-center gap-2 transition-all hover:scale-105"
        >
          <UserPlus className="h-4 w-4" />
          Add User
        </Button>
      </div>

      {/* User Table */}
      <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[#e9d5f0] border-b-2 border-[#c8a2d0]">
                <th className="px-6 py-4 text-left text-[#1a0a1f]">Name</th>
                <th className="px-6 py-4 text-left text-[#1a0a1f]">Role</th>
                <th className="px-6 py-4 text-left text-[#1a0a1f]">Email</th>
                <th className="px-6 py-4 text-left text-[#1a0a1f]">Department</th>
                <th className="px-6 py-4 text-left text-[#1a0a1f]">Status</th>
                <th className="px-6 py-4 text-right text-[#1a0a1f]">Options</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <tr 
                    key={user.id}
                    className="border-b border-[#e9d5f0] hover:bg-[#f9f5fb] transition-colors"
                  >
                    <td className="px-6 py-4 text-[#1a0a1f]">{user.name}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-sm ${getRoleBadgeColor(user.role)}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-[#717182]">{user.email}</td>
                    <td className="px-6 py-4 text-[#1a0a1f]">{user.department}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(user.status)}`}>
                        {user.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          onClick={() => handleEdit(user.id)}
                          className="bg-[#1a0a1f] hover:bg-[#2a1a2f] text-white rounded-lg px-4 py-2 text-sm transition-all hover:scale-105"
                        >
                          Edit
                        </Button>
                        <Button
                          onClick={() => handleDelete(user.id)}
                          className="bg-[#1a0a1f] hover:bg-[#2a1a2f] text-white rounded-lg px-4 py-2 text-sm transition-all hover:scale-105"
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-[#717182]">
                    No users found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Department Breakdown */}
      <div className="mt-6 bg-white border-2 border-[#c8a2d0] rounded-2xl p-6 shadow-lg">
        <h3 className="mb-4 text-[#1a0a1f]">Users by Department</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {["IT", "Finance", "Operations", "HR"].map((dept) => {
            const count = users.filter(u => u.department === dept).length;
            return (
              <div key={dept} className="bg-[#f9f5fb] border-2 border-[#d8b5e0] rounded-xl p-4">
                <p className="text-[#717182] text-sm mb-1">{dept}</p>
                <p className="text-[#1a0a1f] text-2xl">{count}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
