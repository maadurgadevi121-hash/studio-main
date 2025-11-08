export function Footer() {
  return (
    <footer className="py-6 border-t">
      <div className="container mx-auto px-4">
        <p className="text-center text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} WhisperChef. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
