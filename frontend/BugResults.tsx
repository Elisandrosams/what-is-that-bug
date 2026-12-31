import { Text, View } from "react-native";

export type BugResult = {
  bugFound: boolean;
  features: string[];
  matches: {
    commonName: string;
    scientificName: string;
    fictionalSource: string | null;
    confidence: "high" | "medium" | "low";
  }[];
};

export default function BugResults({ result }: { result: BugResult }) {
    return (
        <View>
            {result.matches.map((match) => (
                <Text key={match.commonName}>{match.commonName}</Text>
            ))}
        </View>
    )
}