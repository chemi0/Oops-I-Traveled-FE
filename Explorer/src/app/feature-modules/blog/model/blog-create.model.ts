export interface BlogCreate {
    title: string;
    description: string;
    images?: string[]; // can be empty
    videos?: string[]; // can be empty
}
