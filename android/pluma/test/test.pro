# Solo para la prueba en Java: deja a la vista lo que ella llama.
-keep class io.github.biopeat.pluma.PenReader { static *** read(...); }
-keep class io.github.biopeat.pluma.PenReader$* { *; }
-keep class io.github.biopeat.pluma.PenPayload { *; }
-keep class io.github.biopeat.pluma.PenPayload$* { *; }
-dontwarn java.lang.invoke.**
