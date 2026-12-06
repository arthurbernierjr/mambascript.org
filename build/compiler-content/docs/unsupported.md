## Language compatibility

MambaScript has its own indentation rules, keywords and compilation behavior. CoffeeScript input is not guaranteed to be valid MambaScript. Labeled loops, for example, use `name: forEvery …` as a statement; the same shape in a value position is an implicit object.

## Type checker gaps

Types are gradual: unannotated values can remain `Any`. Some rejections from the older type checker—including down-casts, class return types and unmatched constructor arguments in older syntax—are still being reviewed against the current rules. The compiler repository tracks those cases in its type-checker regression suite.
