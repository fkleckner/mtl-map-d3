import React, { useEffect, useRef, useState } from "react";
import * as d3 from "d3";

const MapVisualization = () => {
  const svgRef = useRef(null);
  const containerRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dimensions, setDimensions] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  // Handle window resize
  useEffect(() => {
    const updateDimensions = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  useEffect(() => {
    const loadDataAndRender = async () => {
      try {
        // Load all data files
        const [mtl, streets, places] = await Promise.all([
          d3.json("data/neighborhood.geojson"),
          d3.json("data/geobase.json"),
          d3.json("data/donors.json"),
        ]);

        console.log("Rendering with dimensions:", dimensions);

        // Get projection sized to container
        // divide dimensions by 1.2 to add some padding around the map
        const projection = d3
          .geoMercator()
          .fitSize([dimensions.width / 1.2, dimensions.height / 1.2], mtl);
        const path = d3.geoPath().projection(projection);

        // Select SVG and clear previous content
        const svg = d3.select(svgRef.current);
        svg.selectAll("*").remove();

        // Create main group
        const content = svg.append("g").attr("id", "content");

        // Create map group
        const mapGroup = content.append("g").attr("class", "map");

        console.log("Rendering streets");
        // Render streets
        mapGroup
          .selectAll("path")
          .data(streets.features)
          .join("path")
          .attr("d", path)
          .style("stroke", "red")
          .style("fill", "none")
          .style("stroke-width", 1);

        // Create locations group
        const locationsGroup = content.append("g").attr("class", "locations");
        console.log("Adding locations");
        // Add location images
        places.locations.forEach((data) => {
          const loc = data.location;
          locationsGroup
            .append("image")
            .attr("class", "figures")
            .attr("href", "data/star-svgrepo-com.svg")
            .attr("width", 30)
            .attr("height", 30)
            .attr("fill", "black")
            .attr(
              "transform",
              `translate(${projection(loc)[0]}, ${projection(loc)[1]})`
            );
        });

        setIsLoading(false);
      } catch (err) {
        console.error("Error loading data:", err);
        setError(
          "Failed to load map data. Please check that all data files are available."
        );
        setIsLoading(false);
      }
    };
    console.log("Load data and render with dimensions:", dimensions);
    loadDataAndRender();
  }, [dimensions]);

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        margin: 0,
        padding: 0,
        overflow: "hidden",
      }}
    >
      {isLoading && (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            fontSize: "1.5rem",
            color: "#666",
          }}
        >
          Loading map data...
        </div>
      )}
      {error && (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            fontSize: "1.5rem",
            color: "#dc2626",
            padding: "1rem",
            backgroundColor: "#fef2f2",
            borderRadius: "0.5rem",
          }}
        >
          {error}
        </div>
      )}
      {!isLoading && !error && (
        <svg
          ref={svgRef}
          width={dimensions.width}
          height={dimensions.height}
          style={{ display: "block", backgroundColor: "white" }}
        />
      )}
    </div>
  );
};

export default MapVisualization;
