import * as d3 from "d3";

export type PopulationObservation = {
  date: string;
  value: number;
};

export type CountryPopulation = {
  place: string;
  female: PopulationObservation;
  male: PopulationObservation;
};

type BarPlotProps = {
  data: CountryPopulation[];
  ariaLabel: string;
  width?: number;
  height?: number;
  marginTop?: number;
  marginRight?: number;
  marginBottom?: number;
  marginLeft?: number;
};

const genders = [
  { key: "female", label: "Female", color: "var(--palette-teal)" },
  { key: "male", label: "Male", color: "var(--palette-navy)" },
] as const;

const populationFormatter = new Intl.NumberFormat("en-US");

export default function BarPlot({
  data,
  ariaLabel,
  width = 640,
  height = 440,
  marginTop = 64,
  marginRight = 24,
  marginBottom = 58,
  marginLeft = 80,
}: BarPlotProps) {
  const plotBottom = height - marginBottom;
  const x = d3
    .scaleBand<string>()
    .domain(data.map((country) => country.place))
    .range([marginLeft, width - marginRight])
    .padding(0.24);
  const genderX = d3
    .scaleBand<string>()
    .domain(genders.map((gender) => gender.key))
    .range([0, x.bandwidth()])
    .padding(0.12);
  const maximum =
    d3.max(data.flatMap((country) => [country.female.value, country.male.value])) ??
    0;
  const y = d3
    .scaleLinear([0, maximum || 1], [plotBottom, marginTop])
    .nice();
  const yTicks = y.ticks(5);
  const formatPopulation = d3.format(".3s");

  return (
    <svg
      width={width}
      height={height}
      role="img"
      aria-label={ariaLabel}
    >
      {genders.map((gender, index) => (
        <g key={gender.key} transform={`translate(${marginLeft + index * 120} 20)`}>
          <rect width="14" height="14" fill={gender.color} />
          <text x="20" y="12" fill="currentColor" fontSize="13">
            {gender.label}
          </text>
        </g>
      ))}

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

      <g fill="none" stroke="currentColor">
        <line
          x1={marginLeft}
          x2={width - marginRight}
          y1={plotBottom}
          y2={plotBottom}
        />
        <line
          x1={marginLeft}
          x2={marginLeft}
          y1={marginTop}
          y2={plotBottom}
        />
      </g>

      {data.map((country) => {
        const countryX = x(country.place);
        if (countryX === undefined) {
          return null;
        }

        return (
          <g key={country.place}>
            {genders.map((gender) => {
              const subgroupX = genderX(gender.key);
              const observation = country[gender.key];
              if (subgroupX === undefined) {
                return null;
              }

              return (
                <rect
                  key={gender.key}
                  x={countryX + subgroupX}
                  y={y(observation.value)}
                  width={genderX.bandwidth()}
                  height={plotBottom - y(observation.value)}
                  fill={gender.color}
                >
                  <title>
                    {`${country.place} ${gender.label}: ${populationFormatter.format(
                      observation.value,
                    )} (${observation.date})`}
                  </title>
                </rect>
              );
            })}
          </g>
        );
      })}

      {data.map((country) => {
        const countryX = x(country.place);
        if (countryX === undefined) {
          return null;
        }

        const center = countryX + x.bandwidth() / 2;
        return (
          <g key={`axis-${country.place}`}>
            <line
              x1={center}
              x2={center}
              y1={plotBottom}
              y2={plotBottom + 5}
              stroke="currentColor"
            />
            <text
              x={center}
              y={plotBottom + 22}
              fill="currentColor"
              fontSize="13"
              textAnchor="middle"
            >
              {country.place}
            </text>
          </g>
        );
      })}

      <text
        x={(marginLeft + width - marginRight) / 2}
        y={height - 8}
        fill="currentColor"
        fontSize="12"
        textAnchor="middle"
      >
        Country
      </text>
      <text
        transform={`translate(18 ${(plotBottom + marginTop) / 2}) rotate(-90)`}
        fill="currentColor"
        fontSize="12"
        textAnchor="middle"
      >
        Population
      </text>
    </svg>
  );
}
