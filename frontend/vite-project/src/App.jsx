import { useEffect, useMemo, useState } from "react";
import { useAppContext } from "./context/AppContext.jsx";
import { ACTIONS } from "./context/appReducer.js";
import {
  registerUser,
  loginUser,
  getUsers,
  syncDataset,
  getDataset,
} from "./api";
import "./App.css";

const initialRegister = {
  name: "",
  email: "",
  password: "",
  role: "developer",
  department: "",
};

const initialLogin = {
  email: "",
  password: "",
};

const tabs = [
  { key: "login", label: "Login" },
  { key: "register", label: "Register" },
  { key: "users", label: "Users" },
  { key: "sync", label: "Sync" },
  { key: "dataset", label: "Dataset" },
];

function App() {
  const { state, dispatch } = useAppContext();
  const { user, token, isAuthenticated, loading, message, error, users, dataset, activeTab } = state;

  const [tab, setTab] = useState(activeTab);
  const [registerForm, setRegisterForm] = useState(initialRegister);
  const [loginForm, setLoginForm] = useState(initialLogin);

  useEffect(() => {
    dispatch({ type: ACTIONS.SET_TAB, payload: tab });
  }, [tab, dispatch]);

  const activeHeader = useMemo(() => {
    if (tab === "login") return "Login to your account";
    if (tab === "register") return "Create a new user";
    if (tab === "users") return "Users list";
    if (tab === "sync") return "Sync dataset";
    if (tab === "dataset") return "Dataset preview";
    return "Issue Tracker";
  }, [tab]);

  const clearStatus = () => {
    dispatch({ type: ACTIONS.CLEAR_STATUS });
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    dispatch({ type: ACTIONS.LOGOUT });
    setTab("login");
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    dispatch({ type: ACTIONS.SET_LOADING, payload: true });
    clearStatus();

    try {
      await registerUser(registerForm);
      dispatch({ type: ACTIONS.SET_MESSAGE, payload: "Registration successful. Please login." });
      setRegisterForm(initialRegister);
      setTab("login");
    } catch (err) {
      dispatch({ type: ACTIONS.SET_ERROR, payload: err.message });
    } finally {
      dispatch({ type: ACTIONS.SET_LOADING, payload: false });
    }
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    dispatch({ type: ACTIONS.SET_LOADING, payload: true });
    clearStatus();

    try {
      const result = await loginUser(loginForm);
      const authData = result.data;
      localStorage.setItem("token", authData.token);
      localStorage.setItem("user", JSON.stringify(authData));
      dispatch({ type: ACTIONS.SET_USER, payload: { user: authData, token: authData.token } });
      dispatch({ type: ACTIONS.SET_MESSAGE, payload: "Login successful." });
      setTab("users");
      setLoginForm(initialLogin);
    } catch (err) {
      dispatch({ type: ACTIONS.SET_ERROR, payload: err.message });
    } finally {
      dispatch({ type: ACTIONS.SET_LOADING, payload: false });
    }
  };

  const handleFetchUsers = async () => {
    dispatch({ type: ACTIONS.SET_LOADING, payload: true });
    clearStatus();
    try {
      const result = await getUsers(token);
      dispatch({ type: ACTIONS.SET_USERS, payload: result.data || [] });
      dispatch({ type: ACTIONS.SET_MESSAGE, payload: result.message || "Users fetched successfully" });
    } catch (err) {
      dispatch({ type: ACTIONS.SET_ERROR, payload: err.message });
    } finally {
      dispatch({ type: ACTIONS.SET_LOADING, payload: false });
    }
  };

  const handleSync = async () => {
    dispatch({ type: ACTIONS.SET_LOADING, payload: true });
    clearStatus();
    try {
      const result = await syncDataset(token);
      dispatch({ type: ACTIONS.SET_MESSAGE, payload: result.message || "Dataset synchronized successfully" });
    } catch (err) {
      dispatch({ type: ACTIONS.SET_ERROR, payload: err.message });
    } finally {
      dispatch({ type: ACTIONS.SET_LOADING, payload: false });
    }
  };

  const handleDataset = async () => {
    dispatch({ type: ACTIONS.SET_LOADING, payload: true });
    clearStatus();
    try {
      const result = await getDataset();
      dispatch({ type: ACTIONS.SET_DATASET, payload: result });
      dispatch({ type: ACTIONS.SET_MESSAGE, payload: "Dataset fetched successfully." });
    } catch (err) {
      dispatch({ type: ACTIONS.SET_ERROR, payload: err.message });
    } finally {
      dispatch({ type: ACTIONS.SET_LOADING, payload: false });
    }
  };

  const renderTabContent = () => {
    if (tab === "login") {
      return (
        <form className="card" onSubmit={handleLogin}>
          <h2>Login</h2>
          <label>
            Email
            <input
              type="email"
              value={loginForm.email}
              onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={loginForm.password}
              onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
              required
            />
          </label>
          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      );
    }

    if (tab === "register") {
      return (
        <form className="card" onSubmit={handleRegister}>
          <h2>Register</h2>
          <label>
            Name
            <input
              type="text"
              value={registerForm.name}
              onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
              required
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={registerForm.email}
              onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={registerForm.password}
              onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
              required
            />
          </label>
          <label>
            Role
            <select
              value={registerForm.role}
              onChange={(e) => setRegisterForm({ ...registerForm, role: e.target.value })}
            >
              <option value="developer">developer</option>
              <option value="tester">tester</option>
              <option value="manager">manager</option>
              <option value="admin">admin</option>
            </select>
          </label>
          <label>
            Department
            <input
              type="text"
              value={registerForm.department}
              onChange={(e) => setRegisterForm({ ...registerForm, department: e.target.value })}
            />
          </label>
          <button type="submit" disabled={loading}>
            {loading ? "Registering..." : "Register"}
          </button>
        </form>
      );
    }

    if (tab === "users") {
      return (
        <div className="card card-table">
          <div className="card-header">
            <h2>Users</h2>
            <button onClick={handleFetchUsers} disabled={!isAuthenticated || loading}>
              {loading ? "Loading..." : "Fetch Users"}
            </button>
          </div>
          {users.length === 0 ? (
            <p>No users loaded yet. Click "Fetch Users".</p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>User ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((item) => (
                    <tr key={item._id}>
                      <td>{item.userId}</td>
                      <td>{item.name}</td>
                      <td>{item.email}</td>
                      <td>{item.role}</td>
                      <td>{item.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      );
    }

    if (tab === "sync") {
      return (
        <div className="card">
          <h2>Sync Dataset</h2>
          <p>
            Use an admin or manager account to synchronize the backend dataset into MongoDB.
          </p>
          <button onClick={handleSync} disabled={!isAuthenticated || loading}>
            {loading ? "Syncing..." : "Sync dataset"}
          </button>
        </div>
      );
    }

    if (tab === "dataset") {
      return (
        <div className="card">
          <div className="card-header">
            <h2>Dataset Preview</h2>
            <button onClick={handleDataset} disabled={loading}>
              {loading ? "Loading..." : "Fetch dataset"}
            </button>
          </div>
          {dataset ? (
            <pre>{JSON.stringify(dataset, null, 2)}</pre>
          ) : (
            <p>Press "Fetch dataset" to preview the loaded backend dataset.</p>
          )}
        </div>
      );
    }

    return null;
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <h1>Issue Tracker UI</h1>
          <p>Vite + React frontend connected to backend APIs.</p>
        </div>
        <div className="user-box">
          {isAuthenticated ? (
            <>
              <strong>{user?.name}</strong>
              <span>{user?.role}</span>
              <button className="link-button" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <span>Not authenticated</span>
          )}
        </div>
      </header>

      <nav className="tabs">
        {tabs.map((item) => (
          <button
            key={item.key}
            className={tab === item.key ? "active" : ""}
            onClick={() => setTab(item.key)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <main>
        <div className="status-panel">
          <p className={message ? "info" : error ? "error" : ""}>
            {message || error || activeHeader}
          </p>
        </div>
        {renderTabContent()}
      </main>
    </div>
  );
}

export default App;
