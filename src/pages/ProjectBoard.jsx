import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useTaskStore } from "@/store/useTaskStore";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus } from "lucide-react";

// Define our standard columns
const COLUMNS = [
  { id: "TODO", title: "To Do" },
  { id: "IN_PROGRESS", title: "In Progress" },
  { id: "IN_REVIEW", title: "In Review" },
  { id: "DONE", title: "Done" },
];

export default function ProjectBoard() {
  const { projectId } = useParams();
  const { tasks, fetchTasks, createTask, isLoading } = useTaskStore();
  const { projects } = useWorkspaceStore();

  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskPriority, setNewTaskPriority] = useState("MEDIUM");

  // Find the current project details so we can show the name
  const currentProject = projects.find((p) => p.id === projectId);

  useEffect(() => {
    if (projectId) {
      fetchTasks(projectId);
    }
  }, [projectId, fetchTasks]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    const success = await createTask({
      projectId,
      title: newTaskTitle,
      priority: newTaskPriority,
      status: "TODO",
    });

    if (success) {
      setIsNewTaskModalOpen(false);
      setNewTaskTitle("");
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "URGENT":
        return "bg-red-100 text-red-700";
      case "HIGH":
        return "bg-orange-100 text-orange-700";
      case "MEDIUM":
        return "bg-yellow-100 text-yellow-700";
      case "LOW":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  if (isLoading && tasks.length === 0) {
    return <div className="p-8 text-slate-500">Loading board...</div>;
  }

  return (
    <div className="flex h-full flex-col space-y-6">
      {/* Board Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-medium text-slate-500 mb-1">
            Projects / {currentProject?.key || "Board"}
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            {currentProject?.name || "Kanban Board"}
          </h1>
        </div>

        <Dialog open={isNewTaskModalOpen} onOpenChange={setIsNewTaskModalOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" /> Create Task
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Task</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateTask} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="title">Task Title</Label>
                <Input
                  id="title"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  autoFocus
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Select
                  value={newTaskPriority}
                  onValueChange={setNewTaskPriority}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LOW">Low</SelectItem>
                    <SelectItem value="MEDIUM">Medium</SelectItem>
                    <SelectItem value="HIGH">High</SelectItem>
                    <SelectItem value="URGENT">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full">
                Create Task
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Kanban Columns */}
      <div className="flex flex-1 gap-6 overflow-x-auto pb-4">
        {COLUMNS.map((column) => (
          <div
            key={column.id}
            className="flex w-80 flex-shrink-0 flex-col rounded-xl bg-slate-100/80 p-3"
          >
            <h3 className="mb-3 px-1 text-sm font-semibold text-slate-600 uppercase tracking-wider flex justify-between">
              {column.title}
              <span className="bg-slate-200 text-slate-600 rounded-full px-2 py-0.5 text-xs">
                {tasks.filter((t) => t.status === column.id).length}
              </span>
            </h3>

            <div className="flex flex-1 flex-col gap-3 overflow-y-auto">
              {tasks
                .filter((task) => task.status === column.id)
                .map((task) => (
                  <Card
                    key={task.id}
                    className="cursor-grab active:cursor-grabbing hover:border-blue-300 transition-colors"
                  >
                    <CardHeader className="p-3 pb-0">
                      <p className="text-sm font-medium text-slate-900 leading-snug">
                        {task.title}
                      </p>
                    </CardHeader>
                    <CardContent className="p-3 pt-3 flex items-center justify-between">
                      <Badge
                        variant="secondary"
                        className="font-mono text-xs bg-slate-100 text-slate-600 hover:bg-slate-100"
                      >
                        {task.key}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={`border-none ${getPriorityColor(task.priority)} text-[10px] px-1.5 py-0`}
                      >
                        {task.priority}
                      </Badge>
                    </CardContent>
                  </Card>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
