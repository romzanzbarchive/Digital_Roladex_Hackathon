
import java.util.ArrayList;
import java.util.List;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.io.IOException;

public class Rolodex {
    private static final List<Profile> profiles = new ArrayList<>();
    private static final Path STORAGE_PATH = Paths.get(
            System.getProperty("user.home"), ".digital-dex", "profiles.json");

    static {
        loadProfiles();
        if (profiles.isEmpty()) {
            profiles.add(new Profile("Alice", "1234567890", "alice@example.com", "Technology"));
            profiles.add(new Profile("Bob", "9876543210", "bob@example.com", "Finance"));
            profiles.add(new Profile("Charlie", "5556667777", "charlie@example.com", "Healthcare"));
            profiles.add(new Profile("Dave", "3334445555", "dave@example.com", "Technology"));
            saveProfiles();
        }
    }

    public static List<Profile> getProfiles() {
        return profiles;
    }

    public static void addProfile(Profile profile) {
        profiles.add(profile);
        saveProfiles();
    }

    private static void loadProfiles() {
        if (!Files.exists(STORAGE_PATH)) {
            return;
        }

        try {
            String json = Files.readString(STORAGE_PATH, StandardCharsets.UTF_8);
            int index = 0;
            while ((index = json.indexOf("{", index)) >= 0) {
                int end = json.indexOf("}", index);
                if (end < 0) {
                    break;
                }

                String object = json.substring(index + 1, end);
                String name = readJsonField(object, "name");
                String number = readJsonField(object, "number");
                String email = readJsonField(object, "email");
                String industry = readJsonField(object, "industry");
                if (name != null && number != null && email != null && industry != null) {
                    profiles.add(new Profile(name, number, email, industry));
                }
                index = end + 1;
            }
        } catch (IOException | RuntimeException exception) {
            System.err.println("Could not load saved contacts: " + exception.getMessage());
        }
    }

    private static void saveProfiles() {
        try {
            Files.createDirectories(STORAGE_PATH.getParent());
            StringBuilder json = new StringBuilder("[\n");
            for (int i = 0; i < profiles.size(); i++) {
                Profile profile = profiles.get(i);
                json.append("  {")
                        .append("\"name\":").append(writeJsonString(profile.getName())).append(",")
                        .append("\"number\":").append(writeJsonString(profile.getNumber())).append(",")
                        .append("\"email\":").append(writeJsonString(profile.getEmail())).append(",")
                        .append("\"industry\":").append(writeJsonString(profile.getIndustry()))
                        .append("}");
                if (i < profiles.size() - 1) {
                    json.append(",");
                }
                json.append("\n");
            }
            json.append("]\n");
            Files.writeString(STORAGE_PATH, json.toString(), StandardCharsets.UTF_8);
        } catch (IOException exception) {
            System.err.println("Could not save contacts: " + exception.getMessage());
        }
    }

    private static String readJsonField(String object, String fieldName) {
        String key = "\"" + fieldName + "\"";
        int keyIndex = object.indexOf(key);
        if (keyIndex < 0) {
            return null;
        }

        int colonIndex = object.indexOf(':', keyIndex + key.length());
        if (colonIndex < 0) {
            return null;
        }

        int valueStart = object.indexOf('"', colonIndex + 1);
        if (valueStart < 0) {
            return null;
        }

        StringBuilder value = new StringBuilder();
        boolean escaped = false;
        for (int i = valueStart + 1; i < object.length(); i++) {
            char character = object.charAt(i);
            if (escaped) {
                switch (character) {
                    case '"' -> value.append('"');
                    case '\\' -> value.append('\\');
                    case 'n' -> value.append('\n');
                    case 'r' -> value.append('\r');
                    case 't' -> value.append('\t');
                    default -> value.append(character);
                }
                escaped = false;
            } else if (character == '\\') {
                escaped = true;
            } else if (character == '"') {
                return value.toString();
            } else {
                value.append(character);
            }
        }
        return null;
    }

    private static String writeJsonString(String value) {
        StringBuilder json = new StringBuilder("\"");
        for (int i = 0; i < value.length(); i++) {
            char character = value.charAt(i);
            switch (character) {
                case '"' -> json.append("\\\"");
                case '\\' -> json.append("\\\\");
                case '\n' -> json.append("\\n");
                case '\r' -> json.append("\\r");
                case '\t' -> json.append("\\t");
                default -> json.append(character);
            }
        }
        return json.append("\"").toString();
    }
}
