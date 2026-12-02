import * as d3 from "d3";

type LinePlotProps = {
  data: { date: string; value: number }[];
  ariaLabel: string;
  width?: number;
  height?: number;
  marginTop?: number;
  marginRight?: number;
  marginBottom?: number;
  marginLeft?: number;
};

export default function LinePlot({
  data,
  ariaLabel,
  width = 640,
  height = 400,
  marginTop = 20,
  marginRight = 30,
  marginBottom = 54,
  marginLeft = 80,
}: LinePlotProps) {
  const x = d3.scaleLinear([0, data.length - 1], [marginLeft, width - marginRight]);
  const [minimum = 0, maximum = 0] = d3.extent(data, (point) => point.value);
  const y = d3.scaleLinear([minimum, maximum], [height - marginBottom, marginTop]);
  const line = d3.line<{ date: string; value: number }>()
    .x((_, index) => x(index))
    .y((point) => y(point.value));
  const xTickIndices =
    data.length <= 6
      ? data.map((_, index) => index)
      : Array.from({ length: 6 }, (_, index) =>
          Math.round((index * (data.length - 1)) / 5),
        );
  const yTicks = y.ticks(5);
  const formatPopulation = d3.format(".3s");

  return (
    <svg
      width={width}
      height={height}
      role="img"
      aria-label={ariaLabel}
    >
      <g fill="none" stroke="currentColor">
        <line
          x1={marginLeft}
          x2={width - marginRight}
          y1={height - marginBottom}
          y2={height - marginBottom}
        />
        <line
          x1={marginLeft}
          x2={marginLeft}
          y1={marginTop}
          y2={height - marginBottom}
        />
      </g>
      {yTicks.map((tick) => (
        <g key={tick}>
          <line
            x1={marginLeft}
            x2={width - marginRight}
            y1={y(tick)}
            y2={y(tick)}
            stroke="currentColor"
            opacity="0.15"
          />
          <text
            x={marginLeft - 10}
            y={y(tick)}
            dy="0.32em"
            fill="currentColor"
            fontSize="12"
            textAnchor="end"
          >
            {formatPopulation(tick)}
          </text>
        </g>
      ))}
      {xTickIndices.map((index) => (
        <g key={index}>
          <line
            x1={x(index)}
            x2={x(index)}
            y1={height - marginBottom}
            y2={height - marginBottom + 5}
            stroke="currentColor"
          />
          <text
            x={x(index)}
            y={height - marginBottom + 20}
            fill="currentColor"
            fontSize="12"
            textAnchor="middle"
          >
            {data[index].date}
          </text>
        </g>
      ))}
      <text
        x={(marginLeft + width - marginRight) / 2}
        y={height - 8}
        fill="currentColor"
        fontSize="12"
        textAnchor="middle"
      >
        Year
      </text>
      <text
        transform={`translate(18 ${(height - marginBottom + marginTop) / 2}) rotate(-90)`}
        fill="currentColor"
        fontSize="12"
        textAnchor="middle"
      >
        Population
      </text>
      <path
        fill="none"
        stroke="var(--palette-teal)"
        strokeWidth="1.5"
        d={line(data) ?? undefined}
      />
      <g
        fill="var(--palette-gray)"
        stroke="var(--palette-teal)"
        strokeWidth="1.5"
      >
        {data.map((point, index) => (
          <circle
            key={`${point.date}-${index}`}
            cx={x(index)}
            cy={y(point.value)}
            r="2.5"
          />
        ))}
      </g>
    </svg>
  );
}