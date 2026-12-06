import { BrowserRouter as Router } from "react-router-dom";
import RoutesView from "./Routes/RoutesView";
import { AuthProvider } from "./context/AuthContext";

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <RoutesView />
      </Router>
    </AuthProvider>
  );
};

export default App;
