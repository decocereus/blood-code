#!/bin/sh
# The compiler for the ride: vectors of four when it is for the browser. RIDE_CC is the real one.
case " $* " in *wasm32*) exec "${RIDE_CC:-clang}" -msimd128 "$@" ;; *) exec "${RIDE_CC:-clang}" "$@" ;; esac
