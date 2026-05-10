export interface User {
    id: number;
    username: string;
}

export interface TaskItem {
    id: number;
    title: string;
    description: string;
    isCompleted: boolean;
    dueDate?: string;
    createdAt: string;
}

export interface PagedResult<T> {
    items: T[];
    totalCount: number;
    pageNumber: number;
    pageSize: number;
}
