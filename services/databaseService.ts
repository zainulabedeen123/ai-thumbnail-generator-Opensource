import { z } from "zod";

// Declare the function signature for use_mcp_tool, which is provided by the execution environment.
declare function use_mcp_tool(server_name: string, tool_name: string, arguments: any): Promise<any>;

// Define the schema for the execute_sql tool arguments
const ExecuteSqlArgumentsSchema = z.object({
  sql: z.string().describe("The SQL query to execute."),
  params: z.array(z.any()).optional().describe("Optional array of parameters for the SQL query."),
});

// Helper function to execute SQL queries using the Neon MCP server
async function executeSql(sql: string, params: any[] = []): Promise<any> {
  try {
    // The use_mcp_tool function is typically provided by the environment
    // or a generated file like .kilocode/mcp.json in some setups.
    // We assume its existence for this task.
    const result = await use_mcp_tool(
      "Neon",
      "execute_sql",
      {
        sql: sql,
        params: params,
      }
    );
    
    if (result.isError) {
      throw new Error(`Database error: ${result.content[0].text}`);
    }

    // Assuming the result content is an array of text parts, 
    // and the first part contains the JSON result of the query execution.
    const jsonResult = JSON.parse(result.content[0].text);
    return jsonResult;

  } catch (error) {
    console.error("Error executing SQL via Neon MCP server:", error);
    throw new Error("Failed to communicate with the database server.");
  }
}

/**
 * Ensures the 'thumbnails' table exists in the database.
 */
export async function ensureThumbnailsTableExists(): Promise<void> {
  const createTableSql = `
    CREATE TABLE IF NOT EXISTS thumbnails (
      id SERIAL PRIMARY KEY,
      prompt TEXT NOT NULL,
      style TEXT,
      expression TEXT,
      overlay_text TEXT,
      text_style TEXT,
      character_action TEXT,
      background TEXT,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `;
  
  console.log("Ensuring 'thumbnails' table exists...");
  await executeSql(createTableSql);
  console.log("'thumbnails' table check complete.");
}

/**
 * Ensures the 'users' table exists in the database.
 */
export async function ensureUsersTableExists(): Promise<void> {
  const createTableSql = `
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `;
  
  console.log("Ensuring 'users' table exists...");
  await executeSql(createTableSql);
  console.log("'users' table check complete.");
}

/**
 * Ensures all necessary tables exist in the database.
 */
export async function ensureTableExists(): Promise<void> {
  await ensureThumbnailsTableExists();
  await ensureUsersTableExists();
}

interface UserData {
  id: string; // Clerk user ID
  email: string;
}

/**
 * Inserts a new user into the database if they don't already exist.
 * @param user The user data to insert.
 */
export async function insertUser(user: UserData): Promise<void> {
  const sql = `
    INSERT INTO users (id, email)
    VALUES ($1, $2)
    ON CONFLICT (id) DO NOTHING;
  `;

  const params = [
    user.id,
    user.email,
  ];

  await executeSql(sql, params);
}

interface ThumbnailMetadata {
  prompt: string;
  style: string | null;
  expression: string;
  overlayText: string;
  textStyle: string;
  characterAction: string;
  background: string;
}

/**
 * Saves the metadata of a generated thumbnail to the database.
 * @param metadata The metadata object to save.
 * @returns The ID of the newly inserted record.
 */
export async function saveThumbnailMetadata(metadata: ThumbnailMetadata): Promise<number> {
  const sql = `
    INSERT INTO thumbnails (
      prompt, style, expression, overlay_text, text_style, character_action, background
    ) VALUES (
      $1, $2, $3, $4, $5, $6, $7
    ) RETURNING id;
  `;

  const params = [
    metadata.prompt,
    metadata.style,
    metadata.expression,
    metadata.overlayText,
    metadata.textStyle,
    metadata.characterAction,
    metadata.background,
  ];

  const result = await executeSql(sql, params);
  
  // Assuming the result structure from the MCP tool for a RETURNING query
  // is an array of rows, and we want the 'id' from the first row.
  if (result && result.length > 0 && result[0].id) {
    return result[0].id;
  }

  throw new Error("Failed to retrieve ID after saving thumbnail metadata.");
}