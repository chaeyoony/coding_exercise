.esc <- function(s) {
  s <- gsub("\\", "\\\\", s, fixed = TRUE)
  s <- gsub("\"", "\\\"", s, fixed = TRUE)
  s <- gsub("\n", "\\n", s, fixed = TRUE)
  s <- gsub("\r", "\\r", s, fixed = TRUE)
  s <- gsub("\t", "\\t", s, fixed = TRUE)
  paste0("\"", s, "\"")
}

.cell <- function(x) {
  if (length(x) == 0) return("null")
  x <- x[[1]]
  if (is.na(x)) return("null")
  if (is.logical(x)) return(if (x) "true" else "false")
  if (is.numeric(x)) {
    if (!is.finite(x)) return("null")
    return(sprintf("%.12g", x))
  }
  .esc(as.character(x))
}

.val <- function(x) {
  if (is.null(x)) return("null")
  if (is.factor(x)) x <- as.character(x)
  if (is.data.frame(x)) x <- as.list(x)
  if (is.list(x)) {
    items <- vapply(x, .val, "")
    if (!is.null(names(x)) && all(names(x) != "")) {
      return(paste0("{", paste(paste0(vapply(names(x), .esc, ""), ":", items), collapse = ","), "}"))
    }
    return(paste0("[", paste(items, collapse = ","), "]"))
  }
  if (length(x) == 1) return(.cell(x))
  paste0("[", paste(vapply(seq_along(x), function(i) .cell(x[i]), ""), collapse = ","), "]")
}

.table <- function(x) {
  if (inherits(x, "table")) x <- as.data.frame(x, stringsAsFactors = FALSE)
  if (is.matrix(x)) x <- as.data.frame(x, stringsAsFactors = FALSE)
  if (!is.data.frame(x)) {
    if (!is.null(names(x))) {
      x <- data.frame(name = names(x), value = unname(x), stringsAsFactors = FALSE)
    } else {
      x <- data.frame(value = x, stringsAsFactors = FALSE)
    }
  }
  cols <- names(x)
  n <- nrow(x)
  rows <- vapply(seq_len(n), function(i) {
    paste0("[", paste(vapply(seq_along(cols), function(j) .cell(x[[j]][i]), ""), collapse = ","), "]")
  }, "")
  paste0("{\"columns\":[", paste(vapply(cols, .esc, ""), collapse = ","),
         "],\"rows\":[", paste(rows, collapse = ","), "]}")
}

.errmsg <- function(e) {
  call <- conditionCall(e)
  msg <- conditionMessage(e)
  if (!is.null(call)) paste0(msg, "  (", paste(deparse(call)[1], collapse = ""), " 에서)") else msg
}

.reset <- function(datadir) {
  env <- new.env(parent = globalenv())
  for (f in list.files(datadir, pattern = "\\.csv$", full.names = TRUE)) {
    nm <- sub("\\.csv$", "", basename(f))
    assign(nm, read.csv(f, stringsAsFactors = FALSE, na.strings = c("", "NA")), envir = env)
  }
  assign(".env", env, envir = globalenv())
}

.run_user <- function(file) {
  env <- get(".env", envir = globalenv())
  code <- paste(readLines(file, warn = FALSE, encoding = "UTF-8"), collapse = "\n")
  err <- NULL
  warns <- character(0)
  out <- capture.output({
    withCallingHandlers(
      tryCatch({
        exprs <- parse(text = code, keep.source = FALSE)
        for (e in exprs) {
          r <- withVisible(eval(e, env))
          if (r$visible) print(r$value)
        }
      }, error = function(e) err <<- .errmsg(e)),
      warning = function(w) {
        warns <<- c(warns, conditionMessage(w))
        invokeRestart("muffleWarning")
      })
  })
  if (length(warns)) out <- c(out, paste0("경고: ", unique(warns)))
  list(stdout = paste(out, collapse = "\n"), error = err)
}

.pack <- function(r, extra = "") {
  paste0("{\"stdout\":", .esc(r$stdout), ",\"error\":",
         if (is.null(r$error)) "null" else .esc(r$error), extra, "}")
}

.run_table <- function(datadir, file) {
  .reset(datadir)
  r <- .run_user(file)
  if (!is.null(r$error)) return(.pack(r))
  env <- get(".env", envir = globalenv())
  if (!exists("result", envir = env, inherits = FALSE)) {
    r$error <- "result 라는 이름의 변수에 정답을 담아 주세요. 예: result <- ..."
    return(.pack(r))
  }
  tbl <- tryCatch(.table(get("result", envir = env)), error = function(e) NULL)
  if (is.null(tbl)) {
    r$error <- "result 를 표로 바꾸지 못했습니다."
    return(.pack(r))
  }
  .pack(r, paste0(",\"table\":", tbl))
}

.run_tests <- function(datadir, file, callsfile) {
  .reset(datadir)
  r <- .run_user(file)
  if (!is.null(r$error)) return(.pack(r))
  env <- get(".env", envir = globalenv())
  calls <- readLines(callsfile, warn = FALSE, encoding = "UTF-8")
  items <- vapply(calls, function(cl) {
    res <- tryCatch({
      v <- eval(parse(text = cl, keep.source = FALSE)[[1]], env)
      paste0("{\"ok\":true,\"value\":", .val(v), "}")
    }, error = function(e) paste0("{\"ok\":false,\"error\":", .esc(.errmsg(e)), "}"))
    res
  }, "", USE.NAMES = FALSE)
  .pack(r, paste0(",\"results\":[", paste(items, collapse = ","), "]"))
}

.run_script <- function(datadir, file) {
  .reset(datadir)
  .pack(.run_user(file))
}

raises <- function(f) {
  tryCatch({ f(); NULL }, error = function(e) "error")
}

err_msg <- function(f) {
  tryCatch({ f(); NULL }, error = function(e) conditionMessage(e))
}

# ---------- 차트 채점: 그려진 그래프에서 '데이터'를 읽어 낸다 ----------
.num <- function(v) {
  if (is.factor(v) || is.character(v)) return(as.character(v))
  if (inherits(v, "Date")) return(as.character(v))
  round(as.numeric(v), 3)
}
.j <- function(v) {                       # 값 하나 → JSON
  if (length(v) == 0 || is.na(v[1])) return("null")
  if (is.character(v)) return(.esc(v[1]))
  sprintf("%.10g", v[1])
}
.arr <- function(xs) paste0("[", paste(xs, collapse = ","), "]")
.vec <- function(v) .arr(vapply(seq_along(v), function(i) .j(v[i]), ""))
.axis_json <- function(title, xlabel, ylabel, bars = character(0), lines = character(0), points = character(0), pie = character(0), extra = "") {
  paste0("{\"title\":", .esc(title), ",\"xlabel\":", .esc(xlabel), ",\"ylabel\":", .esc(ylabel),
         ",\"bars\":", .arr(bars), ",\"lines\":", .arr(lines), ",\"points\":", .arr(points), ",\"pie\":", .arr(pie), extra, "}")
}
.line_json <- function(x, y) paste0("{\"x\":", .vec(.num(x)), ",\"y\":", .vec(.num(y)), "}")
.pair <- function(x, y) paste0("[", .j(x), ",", .j(y), "]")
.txt <- function(v, default = "") if (is.null(v)) default else paste(as.character(v), collapse = " ")

.gg_spec <- function(p) {
  b <- ggplot2::ggplot_build(p)
  labs <- if (exists("get_labs", asNamespace("ggplot2"))) ggplot2::get_labs(p) else p$labels
  flip <- inherits(p$coordinates, "CoordFlip")
  panels <- sort(unique(unlist(lapply(b$data, function(d) as.integer(d$PANEL)))))
  layout <- b$layout$layout
  axes <- vapply(panels, function(pn) {
    xs <- b$layout$panel_scales_x[[layout$SCALE_X[layout$PANEL == pn][1]]]
    disc <- isTRUE(xs$is_discrete())
    lv <- if (disc) as.character(xs$get_limits()) else NULL
    xname <- function(v) if (disc) lv[as.integer(round(as.numeric(v)))] else .num(v)
    bars <- character(0); lines <- character(0); points <- character(0); other <- character(0)
    for (i in seq_along(b$data)) {
      d <- b$data[[i]]; d <- d[as.integer(d$PANEL) == pn, , drop = FALSE]
      g <- class(p$layers[[i]]$geom)[1]
      if (!nrow(d)) next
      if (g %in% c("GeomBar", "GeomCol")) {
        horiz <- isTRUE(d$flipped_aes[1])
        if (horiz) {
          ys <- b$layout$panel_scales_y[[layout$SCALE_Y[layout$PANEL == pn][1]]]
          ylv <- if (isTRUE(ys$is_discrete())) as.character(ys$get_limits()) else NULL
          nm <- function(v) if (!is.null(ylv)) ylv[as.integer(round(as.numeric(v)))] else .num(v)
          d <- d[order(d$y, d$xmin), , drop = FALSE]
          for (k in seq_len(nrow(d))) bars <- c(bars, paste0("[", .j(nm(d$y[k])), ",", .j(.num(d$xmax[k] - d$xmin[k])), ",", .j(.num(d$xmin[k])), "]"))
        } else {
          d <- d[order(d$x, d$ymin), , drop = FALSE]
          for (k in seq_len(nrow(d))) bars <- c(bars, paste0("[", .j(xname(d$x[k])), ",", .j(.num(d$ymax[k] - d$ymin[k])), ",", .j(.num(d$ymin[k])), "]"))
        }
      } else if (g %in% c("GeomLine", "GeomPath", "GeomSmooth")) {
        for (grp in unique(d$group)) { e <- d[d$group == grp, , drop = FALSE]; lines <- c(lines, .line_json(if (disc) vapply(e$x, function(v) xname(v), "") else e$x, e$y)) }
      } else if (g == "GeomPoint") {
        for (k in seq_len(nrow(d))) points <- c(points, .pair(xname(d$x[k]), .num(d$y[k])))
      } else if (g == "GeomBoxplot") {
        d <- d[order(d$x), , drop = FALSE]
        for (k in seq_len(nrow(d))) bars <- c(bars, paste0("[", .j(xname(d$x[k])), ",", .j(.num(d$middle[k])), ",", .j(.num(d$lower[k])), ",", .j(.num(d$upper[k])), "]"))
      } else other <- c(other, g)
    }
    .axis_json(.txt(labs$title), .txt(labs$x), .txt(labs$y), bars, lines, points,
               extra = paste0(",\"geoms\":", .arr(vapply(sort(unique(vapply(p$layers, function(l) class(l$geom)[1], ""))), .esc, "")),
                              if (flip) ",\"flip\":true" else ""))
  }, "")
  unname(axes)
}

# base R 그림 함수는 그리면서 데이터를 적어 두는 버전으로 바꿔 치기한다
.wrap_base <- function(env) {
  log <- new.env(); log$axes <- character(0)
  add <- function(a) log$axes <- c(log$axes, a)
  env$barplot <- function(height, ...) {
    args <- list(...)
    r <- graphics::barplot(height, ...)
    nm <- if (!is.null(args$names.arg)) args$names.arg else if (!is.null(names(height))) names(height) else if (is.matrix(height)) colnames(height) else seq_along(height)
    if (is.null(nm)) nm <- seq_len(if (is.matrix(height)) ncol(height) else length(height))
    h <- if (is.matrix(height)) as.vector(height) else as.numeric(height)
    nm <- if (is.matrix(height)) rep(nm, each = nrow(height)) else nm
    add(.axis_json(.txt(args$main), .txt(args$xlab), .txt(args$ylab),
                   bars = vapply(seq_along(h), function(i) paste0("[", .j(as.character(nm[i])), ",", .j(.num(h[i])), ",0]"), ""),
                   extra = if (isTRUE(args$horiz)) ",\"horizontal\":true" else ""))
    invisible(r)
  }
  env$hist <- function(x, ...) {
    args <- list(...)
    if (is.null(args$main)) args$main <- paste("Histogram of", paste(deparse(substitute(x)), collapse = ""))
    if (is.null(args$xlab)) args$xlab <- paste(deparse(substitute(x)), collapse = "")
    r <- do.call(graphics::hist.default, c(list(x), args))
    add(.axis_json(args$main, args$xlab, .txt(args$ylab, "Frequency"),
                   bars = vapply(seq_along(r$counts), function(i) paste0("[", .j(.num(r$mids[i])), ",", .j(r$counts[i]), ",0]"), "")))
    invisible(r)
  }
  env$plot <- function(x, y = NULL, ...) {
    args <- list(...)
    xl <- if (!is.null(args$xlab)) args$xlab else paste(deparse(substitute(x)), collapse = "")
    yl <- if (!is.null(args$ylab)) args$ylab else paste(deparse(substitute(y)), collapse = "")
    xy <- grDevices::xy.coords(x, y)
    args$xlab <- xl; args$ylab <- yl
    do.call(graphics::plot, c(list(xy$x, xy$y), args))
    type <- if (is.null(args$type)) "p" else args$type
    if (type == "p") add(.axis_json(.txt(args$main), xl, yl, points = vapply(seq_along(xy$x), function(i) .pair(.num(xy$x[i]), .num(xy$y[i])), "")))
    else add(.axis_json(.txt(args$main), xl, yl, lines = .line_json(xy$x, xy$y)))
    invisible(NULL)
  }
  env$boxplot <- function(x, ...) {
    args <- list(...)
    r <- graphics::boxplot(x, ...)
    add(.axis_json(.txt(args$main), .txt(args$xlab), .txt(args$ylab),
                   bars = vapply(seq_len(ncol(r$stats)), function(i) paste0("[", .j(as.character(r$names[i])), ",", .j(.num(r$stats[3, i])), ",", .j(.num(r$stats[2, i])), ",", .j(.num(r$stats[4, i])), "]"), "")))
    invisible(r)
  }
  env$pie <- function(x, labels = names(x), ...) {
    args <- list(...)
    force(labels)
    graphics::pie(x, labels = labels, ...)
    add(.axis_json(.txt(args$main), "", "", pie = vapply(x / sum(x), function(v) .j(.num(v)), ""),
                   extra = paste0(",\"pielabels\":", .arr(vapply(as.character(labels), .esc, "")))))
    invisible(NULL)
  }
  log
}

.run_chart <- function(datadir, file) {
  .reset(datadir)
  env <- get(".env", envir = globalenv())
  log <- .wrap_base(env)
  r <- .run_user(file)
  if (!is.null(r$error)) return(.pack(r))
  p <- if (exists("p", envir = env, inherits = FALSE)) get("p", envir = env) else NULL
  axes <- log$axes
  if (inherits(p, "ggplot")) {
    res <- tryCatch({ a <- .gg_spec(p); print(p); a }, error = function(e) { r$error <<- paste("그래프를 그리지 못했어요:", conditionMessage(e)); NULL })
    if (!is.null(r$error)) return(.pack(r))
    axes <- res
  }
  if (!length(axes)) {
    r$error <- "그래프를 찾지 못했어요. ggplot 문제는 그래프를 p 라는 변수에 담아 주세요 (p <- ggplot(...) + ...)."
    return(.pack(r))
  }
  .pack(r, paste0(",\"chart\":", .arr(axes)))
}
