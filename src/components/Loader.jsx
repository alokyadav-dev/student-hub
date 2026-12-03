// Full-page loading animation
function Loader() {
  return (
    <div className="loader-wrap" role="status" aria-live="polite">
      <div className="loader-ring" />
      <p>Loading Student Hub...</p>
    </div>
  );
}

export default Loader;