import { Component } from "react";

import Icon from "./Icon";

// If a page crashes, show a friendly screen instead of a blank white one.
class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error("Something went wrong:", error);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="error-screen" role="alert">
        <div className="empty-icon">
          <Icon name="alert" />
        </div>
        <h2>Something went wrong</h2>
        <p>
          The page ran into a problem. Reloading usually fixes it, and your data
          is safe.
        </p>
        <button
          className="button"
          onClick={() => window.location.assign("/")}
        >
          Reload Student Hub
        </button>
      </div>
    );
  }
}

export default ErrorBoundary;