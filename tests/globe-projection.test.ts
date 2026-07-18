import { describe, expect, it } from "vitest";

import {
  clusterGlobeLabels,
  getGlobeProjectionRadius,
  projectGlobeLocation,
} from "@/lib/globe-projection";

describe("projectGlobeLocation", () => {
  it("hides a location after its geographic point rotates behind the globe", () => {
    const front = projectGlobeLocation([0, 0], -Math.PI / 2, 0);
    const back = projectGlobeLocation([0, 0], Math.PI / 2, 0);

    expect(front.viewX).toBeCloseTo(0, 8);
    expect(front.viewZ).toBeCloseTo(1, 8);
    expect(front.visible).toBe(true);

    expect(back.viewX).toBeCloseTo(0, 8);
    expect(back.viewZ).toBeCloseTo(-1, 8);
    expect(back.visible).toBe(false);
  });

  it("keeps labels hidden around the silhouette edge", () => {
    const edge = projectGlobeLocation([0, 0], 0, 0);

    expect(edge.viewZ).toBeCloseTo(0, 8);
    expect(edge.visible).toBe(false);
  });

  it("matches COBE's rendered sphere radius", () => {
    expect(getGlobeProjectionRadius(1.2)).toBe(48);
  });

  it("clusters nearby visible flags instead of overlapping their badges", () => {
    const clusters = clusterGlobeLabels([
      { x: 48, y: 52, visible: true, flag: "VN", label: "Vietnam" },
      { x: 54, y: 50, visible: true, flag: "HK", label: "Hong Kong" },
      { x: 78, y: 30, visible: true, flag: "UK", label: "United Kingdom" },
      { x: 50, y: 50, visible: false, flag: "XX", label: "Hidden" },
    ]);

    expect(clusters).toHaveLength(2);
    expect(clusters[0]).toMatchObject({ x: 51, y: 51 });
    expect(clusters[0].markers.map((marker) => marker.flag)).toEqual(["VN", "HK"]);
    expect(clusters[1].markers.map((marker) => marker.flag)).toEqual(["UK"]);
  });
});
