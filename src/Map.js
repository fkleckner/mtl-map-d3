import React, { useEffect, useRef } from "react";
import * as d3 from "d3";

function RenderMap({ svgelement, width, height }) {
  const svgRef = useRef(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    // Load data asynchronously
    Promise.all([
      d3.json("data/neighborhood.geojson"),
      d3.json("data/geobase.json"),
      d3.json("data/donors.json"),
    ])
      .then(([mtl, streets, places]) => {
        const projection = d3
          .geoMercator()
          .fitSize([width / 1.2, height / 1.2], streets);
        const path = d3.geoPath().projection(projection);

        const content = svg.append("g").attr("id", "content");
        const mapGroup = content.append("g").attr("class", "map");

        mapGroup
          .selectAll("path")
          .data(streets.features)
          .join("path")
          .attr("d", path)
          .style("stroke", "red")
          .style("fill", "none")
          .style("stroke-width", 1);

        const locationsGroup = content.append("g").attr("class", "locations");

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
      })
      .catch((error) => {
        console.error("Error loading data:", error);
      });
  }, [width, height]); // Re-run if dimensions change

  return <svg ref={svgRef} width={width} height={height} />;
}

export default RenderMap;
